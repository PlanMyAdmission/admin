import { NextResponse, type NextRequest } from 'next/server';

import { getRun } from '@/entities/tool-run/server';
import { fail, fromError } from '@/shared/api/respond';
import { newRequestId } from '@/shared/api/upstream';

export async function GET(
  request: NextRequest,
  { params }: RouteContext<'/api/documents/[runId]'>,
) {
  const requestId = newRequestId();
  try {
    const run = await getRun((await params).runId);
    if (!run?.document) {
      return fail('DOCUMENT_NOT_FOUND', 'Document not found', 404, requestId);
    }
    const { view_url, download_url } = run.document;
    const target = request.nextUrl.searchParams.has('download')
      ? download_url
      : view_url;
    return NextResponse.redirect(target, {
      headers: { 'cache-control': 'no-store' },
    });
  } catch (error) {
    return fromError(error, requestId);
  }
}
