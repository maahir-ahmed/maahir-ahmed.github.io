import { backupResponse } from '../../../lib/backup'
import { prisma } from '../../../lib/db'

export const dynamic = 'force-dynamic'

// Route handlers sit outside the (dash) layout, so backupResponse checks the
// session cookie itself and answers 401 without one.
export async function GET(request) {
  return backupResponse(request, prisma)
}
