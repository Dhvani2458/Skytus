
function BlogDetail({ blog, onBack }) {
  return (
    <article className="detail-container">
      <button className="back-button" onClick={onBack}>
        ← Back to Blogs
      </button>

      <div
        className="detail-image"
        style={{ backgroundImage: `url(${blog.image})` }}
      >
        <span className="category-tag">{blog.category}</span>
      </div>

      <div className="article-content">
        <div className="article-meta">
          <span>{blog.date}</span>
          <span>•</span>
          <span>{blog.readTime} min read</span>
        </div>

        <h1>{blog.title}</h1>

        <p className="article-author">
          Written by <strong>{blog.author}</strong>
        </p>

        <p className="article-intro">
          {blog.description}
        </p>

        {blog.content.map((paragraph, index) => (
          <p className="article-paragraph" key={index}>
            {paragraph}
          </p>
        ))}

        <div className="article-end">
          <span>Thanks for reading!</span>
          <p>Explore more stories on our blog.</p>
        </div>

        <button className="back-button bottom-back" onClick={onBack}>
          ← Back to All Articles
        </button>
      </div>
    </article>
  );
}

export default BlogDetail;
