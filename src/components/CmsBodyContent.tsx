import { getCmsImageUrl } from "@/lib/cms-media";
import { getCmsBodyBlocks } from "@/lib/cms-body";

export function CmsBodyContent({
  value,
  variant,
}: {
  value: unknown;
  variant: "article" | "section";
}) {
  return getCmsBodyBlocks(value).map((block, index) => {
    const key = `${block.type}-${index}`;
    if (block.type === "image") {
      const imageUrl = getCmsImageUrl(block.imageUrl);
      if (!imageUrl) return null;
      return (
        <figure className={`cms-body-image cms-body-image-${variant}`} key={key}>
          <img src={imageUrl} alt={block.alt} loading="lazy" />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    }

    if (!block.text.trim()) return null;
    if (block.type === "heading") {
      return variant === "article" ? (
        <h2 className="cms-body-heading" key={key}>
          {block.text}
        </h2>
      ) : (
        <h3 className="cms-body-heading" key={key}>
          {block.text}
        </h3>
      );
    }
    if (block.type === "quote") {
      return (
        <blockquote className="cms-body-quote" key={key}>
          <p>{block.text}</p>
          {block.attribution && <cite>{block.attribution}</cite>}
        </blockquote>
      );
    }
    return (
      <p className="cms-body-paragraph" key={key}>
        {block.text}
      </p>
    );
  });
}
