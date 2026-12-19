
import { useState } from "react";

import BlogList from "./components/BlogList";
import BlogDetail from "./components/BlogDetail";

import "./App.css";

const initialBlogs = [
  {
    id: 1,
    title: "The Future of Artificial Intelligence",
    category: "Technology",
    author: "Aarav Patel",
    date: "December 10, 2026",
    readTime: 5,
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900",
    description:
      "Discover how artificial intelligence is transforming industries and changing the way we live and work.",
    content: [
      "Artificial Intelligence has become one of the most important technologies of the modern world. From smart assistants to advanced automation, AI is changing how people interact with technology.",
      "Businesses are using AI to improve productivity, analyze information and provide better customer experiences. It is also helping developers create smarter applications and solve complex problems.",
      "As technology continues to evolve, understanding artificial intelligence will become increasingly valuable. Learning about its opportunities and responsible use can help us prepare for the future."
    ],
  },
  {
    id: 2,
    title: "Simple Habits for a Better Lifestyle",
    category: "Lifestyle",
    author: "Priya Sharma",
    date: "December 12, 2026",
    readTime: 4,
    image:
      "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=900",
    description:
      "Small everyday habits can make a positive difference in your routine, productivity and overall well-being.",
    content: [
      "A balanced lifestyle often begins with simple and consistent daily habits. Organizing your day and making time for important activities can help create a more manageable routine.",
      "Taking regular breaks, spending time on hobbies and maintaining meaningful relationships can make everyday life more enjoyable.",
      "Remember that positive changes do not need to happen all at once. Small improvements over time can help build a sustainable routine."
    ],
  },
  {
    id: 3,
    title: "Beautiful Places Worth Exploring",
    category: "Travel",
    author: "Rahul Mehta",
    date: "December 14, 2026",
    readTime: 6,
    image:
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900",
    description:
      "Explore beautiful destinations, discover different cultures and find inspiration through travelling.",
    content: [
      "Travelling gives us opportunities to explore new places and experience different cultures. Every destination has something unique to offer.",
      "From peaceful natural landscapes to busy city streets, travelling can introduce us to new perspectives and memorable experiences.",
      "Planning ahead, respecting local traditions and keeping an open mind can make every journey more meaningful."
    ],
  },
  {
    id: 4,
    title: "Why Learning Programming Matters",
    category: "Education",
    author: "Ananya Shah",
    date: "December 15, 2026",
    readTime: 5,
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    description:
      "Understand how programming develops problem-solving skills and opens doors to exciting career opportunities.",
    content: [
      "Programming is an important skill in today's digital world. It helps people understand how software works and how digital solutions are created.",
      "Learning programming also encourages logical thinking, creativity and problem-solving. Students can start with simple projects and gradually explore more advanced concepts.",
      "Practising regularly and building real-world projects are useful ways to improve programming skills and gain confidence."
    ],
  },
  {
    id: 5,
    title: "How Technology Shapes Everyday Life",
    category: "Technology",
    author: "Karan Desai",
    date: "December 17, 2026",
    readTime: 4,
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900",
    description:
      "Explore how digital tools and modern technology make communication, education and work more accessible.",
    content: [
      "Technology plays an important role in our daily routines. Smartphones, computers and online platforms have made communication and information sharing easier.",
      "Digital tools are also changing education and workplaces by providing flexible ways to learn, collaborate and complete tasks.",
      "Using technology thoughtfully and developing digital skills can help people make the most of these opportunities."
    ],
  },
  {
    id: 6,
    title: "The Art of Creative Thinking",
    category: "Lifestyle",
    author: "Meera Joshi",
    date: "December 18, 2026",
    readTime: 3,
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900",
    description:
      "Explore practical ways to develop creativity, discover new ideas and express your imagination.",
    content: [
      "Creative thinking allows us to approach everyday challenges from different perspectives. It is useful in learning, working and personal activities.",
      "Reading, exploring new interests and experimenting with ideas can encourage creativity. There is no single way to be creative.",
      "Giving yourself time to explore ideas and learn from experiences can help you develop your own creative approach."
    ],
  },
];

function App() {
  const [blogs] = useState(initialBlogs);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(search.toLowerCase()) ||
      blog.author.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || blog.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleReadMore = (blog) => {
    setSelectedBlog(blog);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedBlog(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="logo" onClick={(e) => {
          e.preventDefault();
          handleBack();
        }}>
          <span>✦</span> BlogSpace
        </a>

        <nav>
          <button onClick={handleBack}>Home</button>
          <button onClick={handleBack}>Blogs</button>
        </nav>

        <span className="nav-label">STORIES & IDEAS</span>
      </header>

      {!selectedBlog ? (
        <>
          <section className="hero">
            <div className="hero-content">
              <span className="hero-tag">WELCOME TO BLOGSPACE</span>
              <h1>
                Ideas worth
                <br />
                <span>sharing.</span>
              </h1>
              <p>
                A place for stories, knowledge and inspiration.
                Explore articles that inform, inspire and make you think.
              </p>

              <button
                className="hero-button"
                onClick={() =>
                  document.getElementById("blogs")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
              >
                Explore Articles →
              </button>
            </div>

            <div className="hero-decoration">
              <span>✦</span>
              <div className="decoration-circle">B</div>
              <span>✧</span>
            </div>
          </section>

          <main id="blogs" className="main-content">
            <BlogList
              blogs={filteredBlogs}
              search={search}
              setSearch={setSearch}
              category={category}
              setCategory={setCategory}
              onReadMore={handleReadMore}
            />
          </main>
        </>
      ) : (
        <main className="main-content detail-main">
          <BlogDetail
            blog={selectedBlog}
            onBack={handleBack}
          />
        </main>
      )}

      <footer className="footer">
        <h2>✦ BlogSpace</h2>
        <p>Stories that inspire. Ideas that connect.</p>
        <span>© 2026 BlogSpace. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default App;
