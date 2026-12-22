// Generated from the plan — the page „bewerbung-als-aushilfe“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useBewerbungAlsAushilfePage } from '@/lib/journey/pages/BewerbungAlsAushilfe';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function BewerbungAlsAushilfe() {
  return <DesignedPage slug="bewerbung-als-aushilfe" blocks={PAGE_BLOCKS['bewerbung-als-aushilfe']} page={useBewerbungAlsAushilfePage()} draw={DRAW} />;
}
