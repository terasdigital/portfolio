import type { Metadata } from "next";
import Link from "next/link";
import { readProjectList } from "@/lib/portfolio";
import { getProjectCategories } from "@/lib/projectCategories";
import AdminForm from "./AdminForm";
import AdminTestimonials, { readAdminTestimonials } from "./AdminTestimonials";
import CategoryField from "./CategoryField";
import { getAdminAccess, projectFields, type AdminProject } from "./access";
import { deleteProject, saveProject, signIn, signOut } from "./actions";

export const metadata: Metadata = {
  title: "Portfolio CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function ProjectFields({
  project,
  categories,
  demoAvailable,
}: {
  project?: AdminProject;
  categories: string[];
  demoAvailable: boolean;
}) {
  return (
    <>
      {project && <input type="hidden" name="id" value={project.id} />}
      <label>
        Project title
        <input name="title" type="text" defaultValue={project?.title} maxLength={120} required />
      </label>
      <CategoryField key={project?.category} categories={categories} category={project?.category} />
      <label>
        Demo URL (optional)
        <input
          name="demo_url"
          type="url"
          placeholder="https://example.com"
          defaultValue={project?.demo_url ?? ""}
          disabled={!demoAvailable}
        />
      </label>
      <label>
        {project ? "Replace image (optional)" : "Project image"}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!project} />
      </label>
      <p className="admin-hint">JPEG, PNG, or WebP up to 4 MB.</p>
    </>
  );
}

async function AdminContent() {
  const access = await getAdminAccess();

  if (access.status === "unconfigured") {
    return <p className="data-state">Set the Supabase URL and publishable key to enable the CMS.</p>;
  }

  if (access.status === "signed-out") {
    return (
      <section className="admin-panel admin-login" aria-labelledby="sign-in">
        <h2 id="sign-in">Sign in</h2>
        <AdminForm label="Sign In" action={signIn}>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        </AdminForm>
      </section>
    );
  }

  if (access.status !== "authorized") {
    return (
      <section className="admin-panel admin-login">
        <p>{access.status === "forbidden"
          ? "This account does not have portfolio administrator access."
          : "The CMS could not verify permissions. Check the Supabase setup and try again."}</p>
        <AdminForm action={signOut} label="Sign Out" />
      </section>
    );
  }

  const [{ data: projects, demoAvailable }, testimonials] = await Promise.all([
    readProjectList<AdminProject>(access.supabase, projectFields),
    readAdminTestimonials(access.supabase),
  ]);
  const fieldOptions = { categories: getProjectCategories(projects ?? []), demoAvailable };

  return (
    <>
      <div className="admin-toolbar">
        <div className="admin-toolbar-links">
          <Link className="button button-outline" href="/projects">View Public Gallery</Link>
          <a className="button button-outline" href="#manage-testimonials">Manage Testimonials</a>
        </div>
        <AdminForm action={signOut} label="Sign Out" />
      </div>
      {!demoAvailable && (
        <p className="data-state admin-migration-note">Apply the demo URL migration in Supabase to enable demo links.</p>
      )}
      <div className="admin-grid">
        <section className="admin-panel" aria-labelledby="add-project">
          <h2 id="add-project">Add a project</h2>
          <AdminForm label="Publish Project" action={saveProject} resetOnSuccess>
            <ProjectFields {...fieldOptions} />
          </AdminForm>
        </section>
        <section className="admin-panel" aria-labelledby="published-projects">
          <h2 id="published-projects">Published projects</h2>
          {!projects && <p className="admin-hint">Could not load projects. Refresh the page to try again.</p>}
          {projects?.length === 0 && <p className="admin-hint">No projects have been published yet.</p>}
          <ul className="admin-projects">
            {projects?.map((project) => (
              <li key={project.id}>
                <details>
                  <summary>
                    <strong>{project.title}</strong>
                    {project.category && <span>{project.category}</span>}
                  </summary>
                  <AdminForm label="Save Changes" action={saveProject}>
                    <ProjectFields {...fieldOptions} project={project} />
                  </AdminForm>
                  <AdminForm label="Delete Project" action={deleteProject}
                    confirm={`Delete “${project.title}” from the public portfolio?`}>
                    <input type="hidden" name="id" value={project.id} />
                  </AdminForm>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <AdminTestimonials result={testimonials} projects={projects} />
    </>
  );
}

export default function AdminPage() {
  return (
    <main id="main" tabIndex={-1} className="site-container project-page">
      <header className="section-heading">
        <h1>Portfolio <em>CMS</em></h1>
      </header>
      <AdminContent />
    </main>
  );
}
