const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns")
dns.setServers(["8.8.8.8", "8.8.4.4"])
const app = express();

app.use(cors({
  origin:["*","http://localhost:5173"],
  methods:['GET','POST','PUT','DELETE','OPTIONS','PATCH'],
  allowedHeaders:['content_Type','Authorization'],
  credentials:true
}));
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Database Connection
const connectToDB = async () => {
  try {
    //await mongoose.connect("mongodb://localhost:27017/mytestDB");
   // await mongoose.connect("mongodb+srv://pragadahemadurgasri:hema@librarybook.vzkv7n1.mongodb.net/mytestDB?appName=librarybook");
    await mongoose.connect("mongodb+srv://pragadahemadurgasri:hema@librarybook.vzkv7n1.mongodb.net/mytestDB?appName=librarybook");
    console.log("Database Connected...");
  } catch (error) {
    console.log("Database Not Connected...", error);
  }
};

connectToDB();

// Schema
const bookSchema = mongoose.Schema({
  bookTitle: String,
  borrowerName: String,
  isReturned: Boolean,
});

// Model
const BooksModel = mongoose.model("Books", bookSchema);

// Home
app.get("/", (req, res) => {
  res.send("Library Book Return Tracker Server Running...");
});

// Create Book Record
app.post("/create/book", async (req, res) => {
  const newBook = BooksModel({
    bookTitle: req.body.bookTitle,
    borrowerName: req.body.borrowerName,
    isReturned: req.body.isReturned,
  });

  await newBook.save();

  res.send(newBook);
});

// Get All Books
app.get("/all/books", async (req, res) => {
  const allBooks = await BooksModel.find();

  res.send(allBooks);
});

// Get Book By Title
app.get("/get/book/title", async (req, res) => {
  try {
    const findBook = await BooksModel.findOne({
      bookTitle: req.body.bookTitle,
    });

    if (!findBook) {
      return res.status(404).send("Book Not Found");
    }

    res.send(findBook);
  } catch {
    res.send("Error");
  }
});

// Update Borrower Name
app.put("/update/book", async (req, res) => {
  const updateBook = await BooksModel.updateOne(
    {
      bookTitle: req.body.bookTitle,
    },
    {
      borrowerName: req.body.borrowerName,
    }
  );

  if (!updateBook) {
    return res.send("Book Not Found");
  }

  res.send(updateBook);
});

// Update Return Status
app.patch("/update/isReturned", async (req, res) => {
  const updateReturned = await BooksModel.updateOne(
    {
      bookTitle: req.body.bookTitle,
    },
    {
      isReturned: req.body.isReturned,
    }
  );

  if (!updateReturned) {
    return res.send("Book Not Found");
  }

  res.send("Return Status Updated");
});

// Delete Book
app.delete("/delete/book", async (req, res) => {
  const deleteBook = await BooksModel.deleteOne({
    bookTitle: req.body.bookTitle,
  });

  if (!deleteBook) {
    return res.send("Book Not Found");
  }

  res.send(deleteBook);
});

// Server
app.listen(8000, () => {
  console.log("Server is running on port 8000");
});
