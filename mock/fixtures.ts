// Data for `npm run dev:mock`: the visual harness fixtures merged into one table, so every page of
// the admin panel has something to show without a gateway. One persona: the platform admin.
import type { Fixtures } from '../tests/visual/mockApi.ts'
import { loadFixtures } from '../tests/visual/mockApi.ts'
import { adminBase } from '../tests/visual/adminFixtures.ts'
import { budgetsFixtures } from '../tests/visual/budgetsFixtures.ts'
import { catalogFixtures } from '../tests/visual/catalogFixtures.ts'
import { homeFixtures } from '../tests/visual/homeFixtures.ts'
import { libraryFixtures } from '../tests/visual/libraryFixtures.ts'
import { mcpFixtures } from '../tests/visual/mcpFixtures.ts'
import { observabilityFixtures } from '../tests/visual/observabilityFixtures.ts'
import { organizationsFixtures } from '../tests/visual/organizationsFixtures.ts'
import { providersFixtures } from '../tests/visual/providersFixtures.ts'
import { settingsFixtures } from '../tests/visual/settingsFixtures.ts'
import { smartFixtures } from '../tests/visual/smartFixtures.ts'
import { usersFixtures } from '../tests/visual/usersFixtures.ts'

// Later tables win: each page's own fixture (providers, catalog) overrides the smaller lists other pages carry.
export function adminFixtures(): Fixtures {
  return {
    ...loadFixtures('common'),
    ...homeFixtures,
    ...observabilityFixtures,
    ...smartFixtures,
    ...budgetsFixtures,
    ...usersFixtures,
    ...organizationsFixtures,
    ...libraryFixtures,
    ...settingsFixtures,
    ...mcpFixtures,
    ...catalogFixtures,
    ...providersFixtures,
    ...adminBase,
  }
}
