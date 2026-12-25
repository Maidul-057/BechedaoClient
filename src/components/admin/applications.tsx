"use client";

import { useMutation } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { QueryPage } from "@/components/dashboard/query-page";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { fetchDocument, qs } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Application } from "@/lib/types";
import { useAction } from "@/lib/use-action";

/** Pending seller applications, with approve and reject. */
export function Applications() {
  const [page, setPage] = useState(1);
  const [review, setReview] = useState<{ application: Application; decision: "approved" | "rejected" } | null>(null);
  const run = useAction(() => setReview(null));
  return (
    <section>
      <h2 className="mb-4 text-2xl">Pending applications</h2>
      <QueryPage<Application>
        path={`/seller-applications/manage${qs({ status: "pending", page, limit: 6 })}`}
        onPage={setPage}
        empty={<p className="panel p-6 text-muted">No applications are waiting for you.</p>}
      >
        {(applications) => (
          <ul className="grid gap-4 xl:grid-cols-2">
            {applications.map((application) => (
              <li key={application._id} className="panel flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl">{application.businessName}</h3>
                    <p className="text-sm break-all text-muted">
                      {application.user?.name}, {application.user?.email}
                    </p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>
                <p className="mt-3 flex-1">{application.businessDescription}</p>
                <p className="mt-2 text-sm text-muted">Applied {formatDate(application.createdAt)}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => setReview({ application, decision: "approved" })}>
                    Approve
                  </button>
                  <button type="button" className="btn btn-sm btn-outline btn-error" onClick={() => setReview({ application, decision: "rejected" })}>
                    Reject
                  </button>
                  {application.nidOrDocument ? (
                    <DocumentButton path={application.nidOrDocument} />
                  ) : (
                    <span className="self-center text-sm font-medium text-warning">No document uploaded yet</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </QueryPage>
      {review && (
        <ConfirmDialog
          title={review.decision === "approved" ? "Approve this seller?" : "Reject this application?"}
          confirmLabel={review.decision === "approved" ? "Approve seller" : "Reject application"}
          danger={review.decision === "rejected"}
          busy={run.isPending}
          onClose={() => setReview(null)}
          onConfirm={() =>
            run.mutate({ path: `/seller-applications/manage/${review.application._id}/review`, method: "PATCH", body: { decision: review.decision } })
          }
        >
          {review.application.user?.name} will be notified.{" "}
          {review.decision === "approved"
            ? review.application.nidOrDocument
              ? "They can start creating listings right away."
              : "They have not uploaded a document, so check who they are first."
            : "They can correct their details and apply again."}
        </ConfirmDialog>
      )}
    </section>
  );
}

/** Identity documents are private, so the file is fetched with the admin's token instead of a plain link. */
export function DocumentButton({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const open = useMutation({
    mutationFn: () => fetchDocument(path),
    onSuccess: (blob) => setUrl(URL.createObjectURL(blob)),
  });
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  return (
    <>
      <button type="button" className="btn btn-sm btn-outline btn-primary" disabled={open.isPending} onClick={() => open.mutate()}>
        <FileText className="size-4" aria-hidden /> View document
      </button>
      {url && (
        <Dialog title="NID or business document" onClose={() => setUrl(null)} wide>
          {/* eslint-disable-next-line @next/next/no-img-element -- private file held in memory */}
          <img src={url} alt="Uploaded identity document" className="mx-auto max-h-[65vh] rounded-field" />
        </Dialog>
      )}
    </>
  );
}
