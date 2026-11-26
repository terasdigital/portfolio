import {
  isTestimonialMigrationMissing,
  testimonialFields,
  type Testimonial,
} from "@/lib/testimonials";
import AdminForm from "./AdminForm";
import type { AdminClient, AdminProject } from "./access";
import { deleteTestimonial, publishTestimonial, saveTestimonial, unpublishTestimonial } from "./testimonialActions";

interface AdminTestimonial extends Testimonial {
  published_at: string | null;
  sample_key: string | null;
  project_id: number | null;
}

type ProjectOption = Pick<AdminProject, "id" | "title">;

function TestimonialFields({
  testimonial,
  projects,
}: {
  testimonial?: AdminTestimonial;
  projects: ProjectOption[] | null;
}) {
  const projectId = testimonial?.project_id;
  const projectAvailable = projectId == null || projects?.some(({ id }) => String(id) === String(projectId));

  return (
    <>
      {testimonial && <input type="hidden" name="id" value={testimonial.id} />}
      <label>
        Client name
        <input name="name" defaultValue={testimonial?.name} maxLength={120} required />
      </label>
      <label>
        Role or business (optional)
        <input name="role" defaultValue={testimonial?.role ?? ""} maxLength={120} />
      </label>
      <label>
        Quote
        <textarea name="feedback" defaultValue={testimonial?.feedback} rows={4} maxLength={1000} required />
      </label>
      <label>
        Photo URL (optional)
        <input name="avatar_url" inputMode="url" defaultValue={testimonial?.avatar_url ?? ""} />
      </label>
      {projects && projectAvailable && (
        <label>
          Related project (optional)
          <select name="project_id" defaultValue={projectId ?? ""}>
            <option value="">No project</option>
            {projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
      )}
    </>
  );
}

function TestimonialEntry({
  testimonial,
  projects,
}: {
  testimonial: AdminTestimonial;
  projects: ProjectOption[] | null;
}) {
  const isSample = testimonial.sample_key !== null;
  const isPublished = testimonial.published_at !== null;
  const status = isSample ? "Example draft" : isPublished ? "Published" : "Draft";

  return (
    <details>
      <summary>
        <strong>{isSample ? testimonial.role : testimonial.name}</strong>
        <span>{status}</span>
      </summary>
      {isSample ? (
        <>
          <p className="admin-hint">Fictional sample for reference.</p>
          <blockquote className="admin-example-quote">{testimonial.feedback}</blockquote>
        </>
      ) : (
        <>
          <AdminForm action={saveTestimonial} label="Save Changes" refreshOnSuccess
            confirm={isPublished ? "Update this testimonial on the public site?" : undefined}>
            <TestimonialFields testimonial={testimonial} projects={projects} />
          </AdminForm>
          {isPublished ? (
            <AdminForm action={unpublishTestimonial} label="Unpublish">
              <input type="hidden" name="id" value={testimonial.id} />
            </AdminForm>
          ) : (
            <AdminForm action={publishTestimonial} label="Publish Testimonial">
              <input type="hidden" name="id" value={testimonial.id} />
              <label className="admin-confirmation">
                <input name="permission" type="checkbox" required />
                I have the client’s permission to publish this quote and attribution.
              </label>
            </AdminForm>
          )}
        </>
      )}
      <AdminForm action={deleteTestimonial} label={isSample ? "Delete Example" : "Delete Testimonial"} refreshOnSuccess
        confirm="Permanently delete this testimonial?">
        <input type="hidden" name="id" value={testimonial.id} />
      </AdminForm>
    </details>
  );
}

export async function readAdminTestimonials(supabase: AdminClient) {
  return supabase.from("testimonials")
    .select(testimonialFields + ", published_at, sample_key, project_id")
    .order("id", { ascending: false })
    .abortSignal(AbortSignal.timeout(8000))
    .overrideTypes<AdminTestimonial[], { merge: false }>();
}

export default function AdminTestimonials({
  result: { data, error },
  projects,
}: {
  result: Awaited<ReturnType<typeof readAdminTestimonials>>;
  projects: ProjectOption[] | null;
}) {
  return (
    <section id="manage-testimonials" className="admin-testimonials" aria-labelledby="manage-testimonials-title">
      <h2 id="manage-testimonials-title">Testimonials</h2>
      {error ? (
        <p className="data-state">{isTestimonialMigrationMissing(error)
          ? "Apply the testimonial workflow migration in Supabase to manage testimonials."
          : "Could not load testimonials. Refresh the page to try again."}</p>
      ) : (
        <div className="admin-grid">
          <section className="admin-panel" aria-labelledby="add-testimonial">
            <h3 id="add-testimonial">Add a testimonial</h3>
            <AdminForm label="Save Draft" action={saveTestimonial} resetOnSuccess refreshOnSuccess>
              <TestimonialFields projects={projects} />
            </AdminForm>
          </section>
          <section className="admin-panel" aria-labelledby="saved-testimonials">
            <h3 id="saved-testimonials">Saved testimonials</h3>
            {data?.length === 0 && <p className="admin-hint">No testimonials have been saved.</p>}
            <ul className="admin-projects">
              {data?.map((testimonial) => (
                <li key={testimonial.id}><TestimonialEntry testimonial={testimonial} projects={projects} /></li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </section>
  );
}
