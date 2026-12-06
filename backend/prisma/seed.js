import { catalog } from '../src/media/catalog.js'
import { requireLocalTestDatabase, seedCatalog, validateCatalog } from './catalogSeed.js'

async function main() {
  const args = process.argv.slice(2)
  const mode = args[0] ?? '--validate-only'
  if (args.length > 1 || !['--validate-only', '--apply-local-test'].includes(mode)) {
    throw new Error('Use --validate-only or --apply-local-test.')
  }
  const count = validateCatalog(catalog)
  if (mode === '--validate-only') {
    console.log(`Validated ${count} catalog titles. No database connection was opened.`)
    return
  }

  // Read env only after validation and an explicit write request.
  await import('dotenv/config')
  const url = process.env.DATABASE_URL
  requireLocalTestDatabase(url)
  const { Prisma, PrismaClient } = await import('@prisma/client')
  const prisma = new PrismaClient({ datasourceUrl: url })
  try {
    await seedCatalog(catalog, prisma, Prisma.DbNull)
    console.log(`Seeded ${count} catalog titles in the local test database.`)
  } catch {
    throw new Error('Catalog transaction failed.')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
