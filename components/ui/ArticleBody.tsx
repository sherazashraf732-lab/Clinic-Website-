export function ArticleBody({ body }: { body: string }) {
  const blocks = body.split(/\n{2,}/);

  return (
    <div className="prose-editorial">
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (trimmed.startsWith("## ")) {
          return <h2 key={index}>{trimmed.slice(3)}</h2>;
        }
        if (trimmed.startsWith("- ")) {
          const items = trimmed
            .split("\n")
            .map((line) => line.replace(/^-\s*/, "").trim())
            .filter(Boolean);
          return (
            <ul key={index}>
              {items.map((item) => (
                <li key={item.slice(0, 30)}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{trimmed}</p>;
      })}
    </div>
  );
}
