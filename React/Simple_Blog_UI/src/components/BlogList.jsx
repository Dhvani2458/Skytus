
import BlogCard from "./BlogCard";

function BlogList({
  blogs,
  search,
  setSearch,
  category,
  setCategory,
  onReadMore,
}) {
  const categories = [
    "All",
    "Technology",
    "Lifestyle",
    "Travel",
    "Education",
  ];

  return (
    <section className="blog-section">
      <div className="blog-heading">
        <div>
          <span className="section-label">OUR LATEST STORIES</span>
          <h2>Explore Our Blogs</h2>
          <p>
            Discover ideas, stories and inspiration from our writers.
          </p>
        </div>
        <span className="post-count">
          {blogs.length} Articles
        </span>
      </div>

      <div className="blog-toolbar">
        <input
          type="search"
          placeholder="Search articles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="category-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active-filter" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {blogs.length > 0 ? (
        <div className="blog-grid">
          {blogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              onReadMore={onReadMore}
            />
          ))}
        </div>
      ) : (
        <div className="blog-empty">
          <span>📚</span>
          <h3>No blogs found</h3>
          <p>Try another search or category.</p>
        </div>
      )}
    </section>
  );
}

export default BlogList;
