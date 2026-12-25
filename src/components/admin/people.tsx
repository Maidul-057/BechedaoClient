"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { QueryPage } from "@/components/dashboard/query-page";
import { FilterSelect, SearchField, Toolbar } from "@/components/dashboard/toolbar";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badges";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, Loading, PageHeader } from "@/components/ui/states";
import { api, qs } from "@/lib/api";
import { formatDate, taka } from "@/lib/format";
import type { Account, Application, Listing, Order, Trust } from "@/lib/types";
import { useAction } from "@/lib/use-action";
import { useFilters } from "@/lib/use-filters";
import { Applications, DocumentButton } from "./applications";

const ACTIONS = {
  ban: { title: "Ban this account?", label: "Ban account", danger: true, text: "They are logged out at once, and any listings are hidden.", path: "ban", body: { isBanned: true } },
  unban: { title: "Unban this account?", label: "Unban account", danger: false, text: "They can log in again and their listings return.", path: "ban", body: { isBanned: false } },
  suspend: { title: "Suspend this seller?", label: "Suspend seller", danger: true, text: "Listings are hidden and new ones are blocked. Existing sales can still be completed.", path: "suspend", body: { isSuspended: true } },
  restore: { title: "Restore this seller?", label: "Restore seller", danger: false, text: "Their listings become visible again.", path: "suspend", body: { isSuspended: false } },
  promote: { title: "Promote to seller?", label: "Promote to seller", danger: false, text: "They can list items right away, without an application.", path: "promote", body: {} },
} as const;
type ActionName = keyof typeof ACTIONS;

/** Shared by Manage Users and Manage Sellers. */
function PeopleTable({ role }: { role: "user" | "seller" }) {
  const { values, page, set, setPage } = useFilters("search", "sellerStatus");
  const [viewing, setViewing] = useState<string | null>(null);
  const [pending, setPending] = useState<{ person: Account; name: ActionName } | null>(null);
  const run = useAction(() => setPending(null));
  const isSellers = role === "seller";

  const columns: Column<Account>[] = [
    {
      header: isSellers ? "Seller" : "User",
      plain: true,
      cell: (row) => (
        <span className="flex items-center gap-3">
          <Avatar name={row.name} src={row.profileImage} />
          <span className="min-w-0">
            <span className="block font-semibold">{(isSellers && row.businessName) || row.name}</span>
            <span className="block text-sm break-all text-muted">{row.email}</span>
          </span>
        </span>
      ),
    },
    { header: "Joined", cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
    ...(isSellers ? [{ header: "Listings", align: "right" as const, cell: (row: Account) => row.listingCount }] : []),
    { header: "Orders", align: "right", cell: (row) => row.orderCount },
    {
      header: "Status",
      cell: (row) => (
        <StatusBadge
          status={row.isBanned ? "banned" : row.isSuspended ? "suspended" : isSellers ? (row.sellerStatus ?? "pending") : "active"}
        />
      ),
    },
    {
      header: "Actions",
      plain: true,
      align: "right",
      cell: (row) => {
        const names: ActionName[] = [];
        if (!isSellers && !row.isBanned) names.push("promote");
        if (isSellers && row.sellerStatus === "approved") names.push(row.isSuspended ? "restore" : "suspend");
        names.push(row.isBanned ? "unban" : "ban");
        return (
          <span className="flex flex-wrap gap-2 xl:justify-end">
            <button type="button" className="btn btn-sm btn-outline btn-primary" onClick={() => setViewing(row._id)}>
              Details
            </button>
            {names.map((name) => (
              <button
                key={name}
                type="button"
                className={`btn btn-sm btn-outline capitalize ${ACTIONS[name].danger ? "btn-error" : "btn-primary"}`}
                onClick={() => setPending({ person: row, name })}
              >
                {name}
              </button>
            ))}
          </span>
        );
      },
    },
  ];

  return (
    <>
      <Toolbar>
        <SearchField value={values.search} placeholder="Search by name or email" onSearch={(search) => set({ search })} />
        {isSellers && (
          <FilterSelect
            label="Seller status"
            all="All statuses"
            value={values.sellerStatus}
            options={["pending", "approved", "rejected"]}
            onChange={(sellerStatus) => set({ sellerStatus })}
          />
        )}
      </Toolbar>
      <QueryPage<Account>
        path={`/users/manage${qs({ role, ...values, page })}`}
        onPage={setPage}
        empty={<EmptyState title={isSellers ? "No sellers found" : "No users found"}>Try a different search or filter.</EmptyState>}
      >
        {(people) => <DataTable label={isSellers ? "Sellers" : "Users"} rows={people} columns={columns} />}
      </QueryPage>
      {viewing && <PersonDialog id={viewing} onClose={() => setViewing(null)} />}
      {pending && (
        <ConfirmDialog
          title={ACTIONS[pending.name].title}
          confirmLabel={ACTIONS[pending.name].label}
          danger={ACTIONS[pending.name].danger}
          busy={run.isPending}
          onClose={() => setPending(null)}
          onConfirm={() =>
            run.mutate({ path: `/users/manage/${pending.person._id}/${ACTIONS[pending.name].path}`, method: "PATCH", body: ACTIONS[pending.name].body })
          }
        >
          <strong className="text-base-content">{pending.person.name}</strong> ({pending.person.email}). {ACTIONS[pending.name].text}
        </ConfirmDialog>
      )}
    </>
  );
}

export function ManageUsers() {
  return (
    <>
      <PageHeader title="Manage Users">Buyer accounts on the platform.</PageHeader>
      <PeopleTable role="user" />
    </>
  );
}

export function ManageSellers() {
  return (
    <>
      <PageHeader title="Manage Sellers">Review applications and look after approved sellers.</PageHeader>
      <Applications />
      <h2 className="mt-10 mb-4 text-2xl">All sellers</h2>
      <PeopleTable role="seller" />
    </>
  );
}

interface PersonDetails {
  user: Account;
  orders: Order[];
  sales: Order[];
  listings: Listing[];
  trust: Trust | null;
  application: Application | null;
}

function PersonDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, error, refetch } = useQuery({ queryKey: ["users", "manage", id], queryFn: () => api<PersonDetails>(`/users/manage/${id}`) });
  return (
    <Dialog title="Account details" onClose={onClose} wide>
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar name={data.user.name} src={data.user.profileImage} size={60} />
            <div>
              <p className="text-lg font-semibold">{data.user.name}</p>
              <p className="break-all text-muted">
                {data.user.email}
                {data.user.phone && `, ${data.user.phone}`}
              </p>
              {data.user.address && <p className="text-muted">{data.user.address}</p>}
            </div>
          </div>
          {data.user.role === "seller" && (
            <div className="rounded-box bg-base-200 p-4">
              <p className="font-semibold">{data.user.businessName}</p>
              <p className="mt-1 text-sm">{data.user.businessDescription}</p>
              <p className="mt-2 text-sm text-muted">
                {data.trust?.rating ? `Rated ${data.trust.rating} from ${data.trust.reviewCount} reviews` : "No reviews yet"},{" "}
                {data.trust?.soldCount} completed sales
              </p>
            </div>
          )}
          {data.application?.nidOrDocument && <DocumentButton path={data.application.nidOrDocument} />}
          {data.user.role === "seller" && (
            <>
              <MiniList title="Listings" rows={data.listings.map((row) => ({ id: row._id, name: row.title, amount: row.price, status: row.status, at: row.createdAt }))} />
              <MiniList title="Sales" rows={data.sales.map(orderRow)} />
            </>
          )}
          <MiniList title="Orders placed" rows={data.orders.map(orderRow)} />
        </div>
      )}
    </Dialog>
  );
}

const orderRow = (order: Order) => ({
  id: order._id,
  name: `${order.orderNumber}, ${order.listingSnapshot.title}`,
  amount: order.amount,
  status: order.status,
  at: order.createdAt,
});

function MiniList({ title, rows }: { title: string; rows: { id: string; name: string; amount: number; status: string; at: string }[] }) {
  return (
    <section>
      <h3 className="mb-1 text-lg">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-muted">None yet.</p>
      ) : (
        <ul className="divide-y divide-base-300">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span className="min-w-0 flex-1 basis-48">{row.name}</span>
              <span className="text-muted">{formatDate(row.at)}</span>
              <StatusBadge status={row.status} />
              <span className="w-20 text-right font-semibold tabular-nums">{taka(row.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
