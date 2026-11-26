import { Image as ImageIcon } from "react-feather";
import { getHttpUrl } from "@/lib/httpUrl";
import type { Project } from "@/lib/portfolio";
import PortfolioImage from "./PortfolioImage";

export default function ProjectCard({
  title,
  category,
  image_url,
  demo_url,
  headingLevel: Heading,
}: Project & { headingLevel: "h2" | "h3" }) {
  const demoUrl = getHttpUrl(demo_url);
  const content = (
    <>
      <div className="project-image">
        <PortfolioImage
          src={image_url}
          sizes="(max-width: 40rem) 100vw, (max-width: 64rem) 50vw, 350px"
          fallback={<span className="image-fallback"><ImageIcon size={22} aria-hidden="true" /> Preview unavailable</span>}
        />
      </div>
      <div className="project-copy">
        {category?.trim() && <p>{category.trim()}</p>}
        <Heading className="project-title">{title}</Heading>
        {demoUrl && (
          <span className="project-demo-label">
            View Demo<span className="sr-only"> (opens in a new tab)</span>
          </span>
        )}
      </div>
    </>
  );

  return (
    <article className="project-card">
      {demoUrl ? (
        <a className="project-demo-link" href={demoUrl} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : content}
    </article>
  );
}
