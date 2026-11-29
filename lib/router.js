'use strict'

const fs = require("node:fs");
const pug = require("pug");
const auth = require("http-auth");
const book_manager = require("./book_manager");

const basic = auth.basic({
  realm: "Enter username and password.",
  file: "./users.htpasswd"
});

async function route(req, res){
  switch (req.url) {
    case "/":
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8"
      });
      res.end(pug.renderFile("./views/top.pug", {user: req.user}))
      break;
    case "/books":
      const books = await book_manager.get_book_list();
      basic.check((req, res) => {
        console.log(`Hello ${req.user}`)
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8"
        });
        res.end(pug.renderFile("./views/book_list.pug", {books, user: req.user}));
      })(req, res);
      break;
    case "/books/add":
      basic.check((req, res) => {
        if (req.method === "POST" && req.user === "admin") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          }).on("end", async () => {
            const params = new URLSearchParams(body);
            const book_name = params.get("book_name");
            await book_manager.add_book(book_name);

            res.writeHead(303, {
              "Location" : "/books"
            });
            res.end();
          })
        } else {
          res.writeHead(400, {
            "Content-Type": "text/html; charset=utf-8"
          });
          res.end(pug.renderFile("./views/bad_request.pug"));
        }
      })(req, res);
      break;
    case "/books/delete":
      basic.check((req, res) => {
        if (req.method === "POST" && req.user === "admin") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          }).on("end", async () => {
            const params = new URLSearchParams(body);
            const book_id = params.get("book_id");
            await book_manager.delete_book(Number(book_id));

            res.writeHead(303, {
              "Location" : "/books"
            });
            res.end();
          })
        } else {
          res.writeHead(400, {
            "Content-Type": "text/html; charset=utf-8"
          });
          res.end(pug.renderFile("./views/bad_request.pug"));
        }
      })(req,res);
      break;
    case "/books/borrow":
      basic.check((req, res) => {
        if (req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          }).on("end", async () => {
            const params = new URLSearchParams(body);
            const book_id = params.get("book_id");

            const result = await book_manager.borrower_book(Number(book_id), req.user);
            if (result) {
              res.writeHead(303, {
                "Location" : "/books"
              });
              res.end();
            } else {
              res.writeHead(200, {
                "Content-Type": "text/html"
              });
              res.end(pug.renderFile("./views/bad_request.pug"));
            }
         })
        } else {
          res.writeHead(400, {
            "Content-Type": "text/html; charset=utf-8"
          });
          res.end(pug.renderFile("./views/bad_request.pug"));
        }
      })(req, res);
      break;
    case "/books/return":
      basic.check((req, res) => {
        if (req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          }).on("end", async () => {
            const params = new URLSearchParams(body);
            const book_id = params.get("book_id");

            const result = await book_manager.return_book(Number(book_id), req.user);
            if (result) {
              res.writeHead(303, {
                "Location" : "/books"
              });
              res.end();
            } else {
              res.writeHead(200, {
                "Content-Type": "text/html"
              });
              res.end(pug.renderFile("./views/bad_request.pug"));
            }
         })
        } else {
          res.writeHead(400, {
            "Content-Type": "text/html; charset=utf-8"
          });
          res.end(pug.renderFile("./views/bad_request.pug"));
        }
      })(req, res);
      break;
    case "/logout":
      res.writeHead(401, {
        "Content-Type": "text/html; charset=utf-8"
      });
      res.end(pug.renderFile("./views/logout.pug"));
      break;
    case "/favicon.ico":
      res.writeHead(200, {
        "Content-Type": "image/vnd.microsoft.icon",
        "Cache-Control": "public, max-age=604800"
      });
      fs.createReadStream("./favicon.ico").pipe(res);
      break;
    case "/img/top.png":
      res.writeHead(200, {
        "Content-Type": "image/png"
      });
      fs.createReadStream("./img/top.png").pipe(res);
      break;
    default:
      res.writeHead(404, {
        "Content-Type": "text/html; charset=utf-8"
      });
      res.end(pug.renderFile("./views/not_found.pug"));
      break;
  }

}



module.exports = {
  route,
}

