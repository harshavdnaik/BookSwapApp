import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  runTransaction,
  updateDoc,
} from "firebase/firestore";

// --------------------------------------------------
// ADD A BOOK
// --------------------------------------------------

export async function addBook(bookData, userId) {
  if (!userId) throw new Error("Please log in first.");

  const user = auth.currentUser;

  if (!user || user.uid !== userId) {
    throw new Error("Your login session is invalid.");
  }

  const price = Number(bookData.price || 0);

  if (!bookData.title?.trim()) {
    throw new Error("Please enter the book title.");
  }

  if (!bookData.author?.trim()) {
    throw new Error("Please enter the author name.");
  }

  if (!["sale", "exchange", "both"].includes(bookData.listingType)) {
    throw new Error("Please select a valid listing type.");
  }

  const book = {
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    subject: bookData.subject || "",
    semester: bookData.semester || "",
    condition: bookData.condition || "Good",
    price,
    listingType: bookData.listingType,
    description: bookData.description || "",
    imageUrl: bookData.imageUrl || "",
    ownerId: userId,
    ownerName: user.displayName || "Student",
    status: "available",
    createdAt: serverTimestamp(),
  };

  const result = await addDoc(collection(db, "books"), book);
  return result.id;
}

// --------------------------------------------------
// GET ALL AVAILABLE BOOKS
// --------------------------------------------------

export async function getAvailableBooks() {
  const q = query(collection(db, "books"), where("status", "==", "available"));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

// --------------------------------------------------
// GET MY LISTINGS
// --------------------------------------------------

export async function getMyListings() {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in first.");

  const q = query(collection(db, "books"), where("ownerId", "==", user.uid));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

// --------------------------------------------------
// GET SELLER PROFILE
// --------------------------------------------------

export async function getSellerProfile(book) {
  if (!book?.ownerId) {
    throw new Error("Seller information is unavailable.");
  }

  return {
    name: book.ownerName || "Student",
  };
}

// --------------------------------------------------
// CREATE SALE OR EXCHANGE REQUEST
// --------------------------------------------------

export async function createBookRequest(
  book,
  requestType = "sale",
  offeredBook = null,
) {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in first.");

  if (!book?.id || !book.ownerId) {
    throw new Error("Book information is incomplete.");
  }

  if (book.ownerId === user.uid) {
    throw new Error("You cannot request your own book.");
  }

  if (!["sale", "exchange"].includes(requestType)) {
    throw new Error("Invalid request type.");
  }

  if (book.listingType !== "both" && book.listingType !== requestType) {
    throw new Error("This book does not support that request type.");
  }

  if (requestType === "exchange") {
    if (!offeredBook?.id) {
      throw new Error("Please select a book to offer for exchange.");
    }

    if (offeredBook.ownerId !== user.uid) {
      throw new Error("You can only offer your own books.");
    }

    if (offeredBook.id === book.id) {
      throw new Error("You cannot exchange a book with itself.");
    }
  }

  // Prevent another pending request for the same book.
  const duplicateQuery = query(
    collection(db, "requests"),
    where("bookId", "==", book.id),
    where("requesterId", "==", user.uid),
    where("status", "==", "pending"),
  );

  const duplicateSnapshot = await getDocs(duplicateQuery);

  if (!duplicateSnapshot.empty) {
    throw new Error("You already have a pending request for this book.");
  }

  const targetBookRef = doc(db, "books", book.id);

  const offeredBookRef =
    requestType === "exchange" ? doc(db, "books", offeredBook.id) : null;

  const requestRef = doc(collection(db, "requests"));
  const contactRef = doc(db, "requestContacts", requestRef.id);

  await runTransaction(db, async (transaction) => {
    // Read all documents before writing.
    const targetSnapshot = await transaction.get(targetBookRef);

    if (!targetSnapshot.exists()) {
      throw new Error("This book is no longer available.");
    }

    const targetData = targetSnapshot.data();

    if (targetData.status !== "available") {
      throw new Error("This book has already been reserved.");
    }

    if (targetData.ownerId !== book.ownerId) {
      throw new Error("The book owner has changed.");
    }

    if (
      targetData.listingType !== "both" &&
      targetData.listingType !== requestType
    ) {
      throw new Error("This listing no longer supports this request.");
    }

    let offeredData = null;

    if (requestType === "exchange") {
      const offeredSnapshot = await transaction.get(offeredBookRef);

      if (!offeredSnapshot.exists()) {
        throw new Error("Your offered book could not be found.");
      }

      offeredData = offeredSnapshot.data();

      if (offeredData.ownerId !== user.uid) {
        throw new Error("You can only offer your own books.");
      }

      if (offeredData.status !== "available") {
        throw new Error("Your offered book is no longer available.");
      }

      transaction.update(offeredBookRef, {
        status: "reserved",
      });
    }

    transaction.set(requestRef, {
      bookId: book.id,
      bookTitle: targetData.title,
      requesterId: user.uid,
      requesterName: user.displayName || "Student",
      ownerId: targetData.ownerId,
      requestType,
      offeredBookId: offeredData ? offeredBook.id : "",
      offeredBookTitle: offeredData ? offeredData.title : "",
      status: "pending",
      createdAt: serverTimestamp(),
    });

    // The contact document is not readable until the request is accepted.
    transaction.set(contactRef, {
      requesterEmail: user.email || "",
      ownerEmail: "",
    });
  });

  return requestRef.id;
}

// --------------------------------------------------
// GET MY SENT REQUESTS
// --------------------------------------------------

export async function getMyRequests() {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in first.");

  const q = query(
    collection(db, "requests"),
    where("requesterId", "==", user.uid),
  );

  const snapshot = await getDocs(q);

  const requests = await Promise.all(
    snapshot.docs.map(async (item) => {
      const request = {
        id: item.id,
        ...item.data(),
      };

      let contactEmail = "";

      if (request.status === "accepted") {
        const contactRef = doc(db, "requestContacts", item.id);
        const contactSnapshot = await getDoc(contactRef);

        if (contactSnapshot.exists()) {
          contactEmail = contactSnapshot.data().ownerEmail || "";
        }
      }

      return {
        ...request,
        contactEmail,
      };
    }),
  );

  return requests;
}

// --------------------------------------------------
// GET INCOMING REQUESTS
// --------------------------------------------------

export async function getIncomingRequests() {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in first.");

  const q = query(collection(db, "requests"), where("ownerId", "==", user.uid));

  const snapshot = await getDocs(q);

  const requests = await Promise.all(
    snapshot.docs.map(async (item) => {
      const request = {
        id: item.id,
        ...item.data(),
      };

      let contactEmail = "";

      if (request.status === "accepted") {
        const contactRef = doc(db, "requestContacts", item.id);
        const contactSnapshot = await getDoc(contactRef);

        if (contactSnapshot.exists()) {
          contactEmail = contactSnapshot.data().requesterEmail || "";
        }
      }

      return {
        ...request,
        contactEmail,
      };
    }),
  );

  return requests;
}

// --------------------------------------------------
// ACCEPT OR REJECT A REQUEST
// --------------------------------------------------

export async function updateRequestStatus(requestId, decision) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in first.");
  }

  if (typeof requestId !== "string" || !requestId.trim()) {
    throw new Error("Request ID is missing. Please try again.");
  }

  if (!["accepted", "rejected"].includes(decision)) {
    throw new Error("Invalid request decision.");
  }

  const requestRef = doc(db, "requests", requestId);
  const contactRef = doc(db, "requestContacts", requestId);

  await runTransaction(db, async (transaction) => {
    const requestSnapshot = await transaction.get(requestRef);

    if (!requestSnapshot.exists()) {
      throw new Error("Request not found.");
    }

    const requestData = requestSnapshot.data();

    if (requestData.ownerId !== user.uid) {
      throw new Error("Only the seller can respond to this request.");
    }

    if (requestData.status !== "pending") {
      throw new Error("This request has already been handled.");
    }

    const targetBookRef = doc(db, "books", requestData.bookId);
    const targetSnapshot = await transaction.get(targetBookRef);

    if (!targetSnapshot.exists()) {
      throw new Error("The requested book could not be found.");
    }

    // Do not read requestContacts here.
    // Contact details are private until the request is accepted.

    if (decision === "accepted") {
      if (targetSnapshot.data().status !== "available") {
        throw new Error("This book is no longer available.");
      }

      // Reserve the seller's book.
      transaction.update(targetBookRef, {
        status: "reserved",
      });

      // Save the seller's email when accepting.
      transaction.update(contactRef, {
        ownerEmail: user.email || "",
      });
    }

    // Update the request status.
    transaction.update(requestRef, {
      status: decision,
    });
  });

  return true;
}

// --------------------------------------------------
// RELEASE OFFERED BOOK AFTER REJECTION
// --------------------------------------------------

export async function releaseOfferedBook(request) {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in first.");

  if (request.requesterId !== user.uid) {
    throw new Error("You cannot release another student's book.");
  }

  if (request.status !== "rejected") {
    throw new Error("You can release your offered book after rejection.");
  }

  if (request.requestType !== "exchange" || !request.offeredBookId) {
    throw new Error("This request does not contain an offered book.");
  }

  const offeredBookRef = doc(db, "books", request.offeredBookId);

  await runTransaction(db, async (transaction) => {
    const offeredSnapshot = await transaction.get(offeredBookRef);

    if (!offeredSnapshot.exists()) {
      throw new Error("Your offered book could not be found.");
    }

    const offeredData = offeredSnapshot.data();

    if (offeredData.ownerId !== user.uid) {
      throw new Error("You do not own this book.");
    }

    if (offeredData.status !== "reserved") {
      throw new Error("This book is not currently reserved.");
    }

    transaction.update(offeredBookRef, {
      status: "available",
    });
  });

  return true;
}

// --------------------------------------------------
// UPDATE BOOK LISTING
// --------------------------------------------------

export async function updateBook(bookId, bookData) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in first.");
  }

  if (!bookId) {
    throw new Error("Book ID is missing.");
  }

  const bookRef = doc(db, "books", bookId);

  // Verify that the listing exists.
  const bookSnapshot = await getDoc(bookRef);

  if (!bookSnapshot.exists()) {
    throw new Error("Book listing not found.");
  }

  const existingBook = bookSnapshot.data();

  // Only the owner can edit the listing.
  if (existingBook.ownerId !== user.uid) {
    throw new Error("You can only edit your own listings.");
  }

  // Do not edit reserved books.
  if (existingBook.status !== "available") {
    throw new Error("Only available listings can be edited.");
  }

  const updatedData = {
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    subject: bookData.subject || "",
    semester: bookData.semester || "",
    price: Number(bookData.price || 0),
    condition: bookData.condition || "Good",
    listingType: bookData.listingType,
    description: bookData.description || "",
    imageUrl: bookData.imageUrl || "",
  };

  await updateDoc(bookRef, updatedData);

  return true;
}
