import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const rejectUnauthorized =
  process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true'

function buildConnectionString(rawUrl: string | undefined) {
  if (!rawUrl) {
    throw new Error('DATABASE_URL is missing')
  }

  const parsed = new URL(rawUrl)
  parsed.searchParams.delete('sslmode')
  parsed.searchParams.delete('sslcert')
  parsed.searchParams.delete('sslrootcert')
  parsed.searchParams.delete('sslkey')

  return parsed.toString()
}

if (!globalForPrisma.prisma) {
  if (!rejectUnauthorized) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
  }

  const pool = new Pool({
    connectionString: buildConnectionString(process.env.DATABASE_URL),
    ssl: {
      rejectUnauthorized,
    },
  })

  const adapter = new PrismaPg(pool)
  globalForPrisma.prisma = new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
