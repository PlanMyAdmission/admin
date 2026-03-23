import apiClient from "./api";
import { DASHBOARD_ROUTES } from "./dashboardRoutes";

const LEADS_PAGE_SIZE = 100;

export async function fetchAllLeads(params = {}) {
  const leads = [];
  let cursor = null;

  do {
    const response = await apiClient.get(DASHBOARD_ROUTES.leads, {
      params: {
        ...params,
        limit: LEADS_PAGE_SIZE,
        ...(cursor ? { cursor } : {}),
      },
    });

    const pageLeads = response.data?.data || [];
    leads.push(...pageLeads);
    cursor = response.data?.pagination?.nextCursor ?? null;
  } while (cursor);

  return leads;
}
