import apiClient from "./api";
import { DASHBOARD_ROUTES } from "./dashboardRoutes";

const LEADS_PAGE_SIZE = 100;

export async function fetchAllLeads(params = {}) {
  const agentId = params.agentId || "432dfda2-f957-4177-aa79-055add708051";
  const leads = [];
  let cursor = null;

  do {
    const response = await apiClient.get(DASHBOARD_ROUTES.leads, {
      params: {
        ...params,
        agentId,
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
