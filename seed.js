const mongoose = require('mongoose');
require('dotenv').config();
const Book = require('./models/Book');

const bookData = {
  semester1: [
    {
      title: "Computer Fundamentals",
      author: "P.K. Sinha",
      subject: "Fundamentals of Computers",
      publication: "BPB Publications",
      year: 2021,
      isbn: "9788176567527"
    },
    {
      title: "Programming in C",
      author: "E. Balagurusamy",
      subject: "C Programming",
      publication: "McGraw Hill",
      year: 2020,
      isbn: "9789353162344"
    },
    {
      title: "Business Communication",
      author: "M.K. Sehgal",
      subject: "Communication",
      publication: "Excel Books",
      year: 2019,
      isbn: "9788174465832"
    },
    {
      title: "Mathematical Foundations of CS",
      author: "Bhavanari Satyanarayana",
      subject: "Maths",
      publication: "BS Publications",
      year: 2020,
      isbn: "9789380353779"
    },
    {
      title: "Introduction to Information Technology",
      author: "V. Rajaraman",
      subject: "IT",
      publication: "PHI",
      year: 2020,
      isbn: "9788120349933"
    }
  ],

  semester2: [
    {
      title: "Digital Electronics",
      author: "R.P. Jain",
      subject: "Digital Logic",
      publication: "McGraw Hill",
      year: 2019,
      isbn: "9780070599118"
    },
    {
      title: "Discrete Mathematics",
      author: "Tremblay & Manohar",
      subject: "Mathematics",
      publication: "McGraw Hill",
      year: 2021,
      isbn: "9780074631135"
    }
  ],

  semester3: [
    {
      title: "Data Structures Using C",
      author: "Reema Thareja",
      subject: "Data Structures",
      publication: "Oxford University Press",
      year: 2022,
      isbn: "9780195676903"
    }
  ],

  semester4: [
    {
      title: "Operating System Concepts",
      author: "Silberschatz, Galvin",
      subject: "Operating Systems",
      publication: "Wiley",
      year: 2020,
      isbn: "9788126514267"
    },
    {
      title: "Unix Concepts and Applications",
      author: "Sumitabha Das",
      subject: "Unix OS",
      publication: "McGraw Hill",
      year: 2021,
      isbn: "9780070145902"
    },
    {
      title: "System Programming",
      author: "Donovan",
      subject: "Systems",
      publication: "McGraw Hill",
      year: 2021,
      isbn: "9780074604825"
    },
    {
      title: "Visual Programming",
      author: "S. S. Khandare",
      subject: "Visual Programming",
      publication: "S. Chand",
      year: 2021,
      isbn: "9788120348516"
    }
  ],

  semester5: [
    {
      title: "Software Engineering",
      author: "Pressman",
      subject: "Software Engineering",
      publication: "McGraw Hill",
      year: 2021,
      isbn: "9780078022120"
    },
    {
      title: "Java Programming",
      author: "E. Balagurusamy",
      subject: "Object-Oriented Programming",
      publication: "McGraw Hill",
      year: 2022,
      isbn: "9789353162346"
    },
    {
      title: "Computer Networks",
      author: "Andrew S. Tanenbaum",
      subject: "Networking",
      publication: "Pearson",
      year: 2021,
      isbn: "9789332518742"
    },
    {
      title: "Data Communication and Networking",
      author: "Behrouz A. Forouzan",
      subject: "Networking",
      publication: "McGraw Hill",
      year: 2020,
      isbn: "9789339219604"
    },
    {
      title: "Design and Analysis of Algorithms",
      author: "Umanagar",
      subject: "Algorithms",
      publication: "Pearson",
      year: 2021,
      isbn: "9789386873257"
    },
    {
      title: "Web Technologies",
      author: "Uttam K. Roy",
      subject: "Web Programming",
      publication: "Oxford University Press",
      year: 2021,
      isbn: "9780199457102"
    },
    {
      title: "Management Information Systems",
      author: "W.S. Jawadekar",
      subject: "MIS",
      publication: "McGraw Hill",
      year: 2021,
      isbn: "9780070144967"
    },
    {
      title: "Computer Graphics",
      author: "Donald Hearn",
      subject: "Graphics",
      publication: "Pearson",
      year: 2020,
      isbn: "9788131707734"
    },
    {
      title: "Object-Oriented Analysis and Design",
      author: "Grady Booch",
      subject: "OOAD",
      publication: "Pearson",
      year: 2021,
      isbn: "9788131705587"
    }
  ],

  semester6: [
    {
      title: "Python Programming",
      author: "Reema Thareja",
      subject: "Programming in Python",
      publication: "Oxford University Press",
      year: 2021,
      isbn: "9780199480179"
    },
    {
      title: "Cloud Computing",
      author: "Kumar Saurabh",
      subject: "Cloud Computing",
      publication: "Wiley India",
      year: 2021,
      isbn: "9788126551187"
    },
    {
      title: "Artificial Intelligence",
      author: "Elaine Rich",
      subject: "AI",
      publication: "McGraw Hill",
      year: 2019,
      isbn: "9780070087707"
    },
    {
      title: "Machine Learning",
      author: "Tom Mitchell",
      subject: "ML",
      publication: "McGraw Hill",
      year: 2020,
      isbn: "9781259096952"
    },
    {
      title: "Compiler Design",
      author: "Aho, Lam, Sethi, Ullman",
      subject: "Compiler Design",
      publication: "Pearson",
      year: 2020,
      isbn: "9789332549449"
    },
    {
      title: "Mobile Application Development",
      author: "Meghraj D. Patil",
      subject: "Mobile Apps",
      publication: "TechKnowledge Publications",
      year: 2022,
      isbn: "9789389846395"
    },
    {
      title: "E-Commerce",
      author: "P.T. Joseph",
      subject: "E-Commerce",
      publication: "PHI",
      year: 2021,
      isbn: "9788120348936"
    },
    {
      title: "Cryptography and Network Security",
      author: "William Stallings",
      subject: "Security",
      publication: "Pearson",
      year: 2021,
      isbn: "9789332518797"
    },
    {
      title: "Entrepreneurship Development",
      author: "S.S. Khanka",
      subject: "Entrepreneurship",
      publication: "S. Chand",
      year: 2021,
      isbn: "9788121918015"
    }
  ]
};

async function seedBooks() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Book.deleteMany({});
    console.log("📦 Old book data cleared!");

    const allBooks = [];

    Object.keys(bookData).forEach((semKey) => {
      const semesterNum = parseInt(semKey.replace('semester', ''));
      bookData[semKey].forEach((book) => {
        allBooks.push({ ...book, semester: semesterNum });
      });
    });

    await Book.insertMany(allBooks);
    console.log("✅ BCA Semester-wise books seeded successfully!");
    process.exit();
  } catch (error) {
    console.error("❌ Error seeding books:", error);
    process.exit(1);
  }
}

seedBooks();
