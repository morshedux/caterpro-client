"use client";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { PageHeader } from "@/components/dashboard/Widgets";
import TransactionsTable from "@/components/dashboard/TransactionsTable";
import { FilterTabs } from "@/components/dashboard/BookingTable";
import Pagination from "@/components/ui/Pagination";
import { ErrorState } from "@/components/ui/States";

export default function CustomerPayments() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi("/payments/history", { status, page });
  return (
    <>
      <PageHeader title="Payment history" text="Every payment attempt, verified by our server." />
      <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["all", "All"], ["paid", "Paid"], ["pending", "Pending"], ["failed", "Failed"], ["refunded", "Refunded"]]} />
      {error ? <ErrorState message={error} onRetry={reload} /> : <TransactionsTable items={data?.items} loading={loading} who="customer" />}
      <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />
    </>
  );
}
