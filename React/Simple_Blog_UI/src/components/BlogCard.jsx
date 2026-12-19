
function BlogCard({ blog, onReadMore }) {
  return (
    <article className="blog-card">
      <div
        className="blog-image"
        style={{ backgroundImage: `url(${blog.image})` }}
      >
        <span className="category-tag">{blog.category}</span>
      </div>

      <div className="blog-card-content">
        <div className="blog-meta">
          <span>{blog.date}</span>
          <span>{blog.readTime} min read</span>
        </div>

        <h3>{blog.title}</h3>

        <p className="blog-description">
          {blog.description}
        </p>

        <div className="blog-card-footer">
          <span className="author">By {blog.author}</span>

          <button onClick={() => onReadMore(blog)}>
            Read Article →
          </button>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;
