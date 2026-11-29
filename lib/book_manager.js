'use strict'

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({log: ["query"]});

async function add_book(book_name) {
  const book = await prisma.books.create({
    data: {
      name: book_name
    }
  });
  console.log(book)
}

async function delete_book(book_id) {
  const book = await prisma.books.delete({
    where: {
      id: book_id,
    },
  });
  console.log(book);
}

async function get_book_list() {
  const books = prisma.books.findMany({orderBy: {id: "asc"}});
  return books;
}

async function borrower_book(book_id, user_name) {
  const borrower = await prisma.books.findFirst({
    select: {
      borrower: true,
    },
    where: {
      id: book_id,
    }
  });

  if (borrower.borrower === null ) {
    const book = await prisma.books.update({
      where: {
        id: book_id,
      },
      data: {
        borrower: user_name,
      },
    });
    return true;
  }
  else {
    console.log(`貸出失敗: user=${user_name} ,book.borrow=${borrower.borrower}, book_id=${book_id}`)
    return false;
  }
}

async function return_book(book_id, user_name) {
  const borrower = await prisma.books.findFirst({
    select: {
      borrower: true,
    },
    where: {
      id: book_id,
    }
  })
  if (borrower.borrower === user_name ) {
    const book = await prisma.books.update({
      where: {
        id: book_id,
      },
      data: {
        borrower: null,
      },
    });
    return true;
  }
  else {
    console.log(`返却失敗: user=${user_name} ,book.borrow=${borrower.borrower}, book_id=${book_id}`)
    return false;
  }
}

module.exports = {
  add_book,
  delete_book,
  get_book_list,
  borrower_book,
  return_book,
}