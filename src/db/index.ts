import Dexie, { type Table } from 'dexie';
import { CollectionItem, LinkItem, TagItem } from '../types';
import { SEED_COLLECTIONS, SEED_TAGS, SEED_LINKS } from './seedData';
import { resolveRss } from '../utils/rssResolver';

export interface AppSetting {
  key: string;
  value: any;
}

export class SavedDatabase extends Dexie {
  links!: Table<LinkItem, number>;
  collections!: Table<CollectionItem, number>;
  tags!: Table<TagItem, number>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super('SavedDB');
    this.version(1).stores({
      links: '++id, url, title, collectionId, *tags, isPinned, isArchived, isRead, isTrash, createdAt, updatedAt',
      collections: '++id, name, createdAt',
      tags: '++id, &name',
      settings: 'key'
    });
  }
}

export const db = new SavedDatabase();

const CURRENT_SEED_VERSION = 'saved-linkwarden-v18';

export async function seedSavedMainData(force = false) {
  // Quick safety check: Rename any existing 'Routine' records to 'Rutin'
  try {
    await db.collections.where('name').equals('Routine').modify({ name: 'Rutin' });
    await db.tags.where('name').equals('routine').modify({ name: 'rutin' });
  } catch {
    // Ignore error if table not ready yet
  }

  const dummyCol = await db.collections.where('name').equals('Research and Studies').first();
  const seedSetting = await db.settings.get('seed_version');
  const bos = (await db.collections.count()) + (await db.links.count()) === 0;

  /* Baştan yükleme (tablolar temizlenir) yalnız: kişi "sıfırla" dediyse, ilk açılışsa ya da ilk sürümün deneme verisi duruyorsa.
     Koleksiyon silmek, sürüm değişmesi ya da sürüm kaydının kaybolması hiçbir şeyi silmez; yalnız eksik hazır kayıtlar bir kez eklenir. */
  const needsFullSeed = force || (!seedSetting && (bos || !!dummyCol));
  const needsIncrementalSync = !needsFullSeed && seedSetting?.value !== CURRENT_SEED_VERSION;

  if (needsFullSeed) {
    const seedUrlSet = new Set(SEED_LINKS.map((s) => s.url));
    const deneme = !force && !seedSetting; // ilk sürümün deneme verisi taşınmaz; öbür her durumda kişinin eklediği bağlantılar korunur
    const existingLinks = deneme ? [] : await db.links.toArray();
    const existingCols = deneme ? [] : await db.collections.toArray();
    const existingColNameById = new Map<number, string>();
    existingCols.forEach((c) => {
      if (c.id) existingColNameById.set(c.id, c.name);
    });
    const customUserLinks = existingLinks.filter(
      (l) =>
        !seedUrlSet.has(l.url) &&
        !l.url.includes('negronshow.blogspot.com/202') &&
        l.url !== 'https://playertwo.lol/game/impact'
    );

    await db.transaction('rw', db.links, db.collections, db.tags, db.settings, async () => {
        // Clear previous dummy data
        await db.links.clear();
        await db.collections.clear();
        await db.tags.clear();

        // 1. Insert Collections
        const colMap = new Map<string, number>();
        const now = Date.now();

        for (let i = 0; i < SEED_COLLECTIONS.length; i++) {
          const colDef = SEED_COLLECTIONS[i];
          const id = await db.collections.add({
            name: colDef.name,
            description: colDef.description,
            color: colDef.color,
            icon: colDef.icon,
            createdAt: now - (SEED_COLLECTIONS.length - i) * 86400000
          });
          colMap.set(colDef.name, id as number);
        }

        // 2. Insert Tags (deduplicated so &name unique constraint never aborts seeding)
        const uniqueTagNames = Array.from(new Set(SEED_TAGS.map(t => t.name)));
        await db.tags.bulkPut(
          uniqueTagNames.map(name => ({
            name,
            color: '#38bdf8'
          }))
        );

        // 3. Insert All Links
        const linksToAdd: LinkItem[] = SEED_LINKS.map((item, index) => {
          const collectionId = colMap.get(item.categoryName) || null;
          return {
            url: item.url,
            title: item.title,
            description: item.description,
            collectionId: collectionId,
            tags: item.tags,
            thumbnail: item.thumbnail,
            views: item.views,
            commentsCount: item.commentsCount,
            authorName: item.authorName,
            rss: resolveRss(item.url) || undefined,
            notes: item.color ? `Özgün Renk: ${item.color}` : '',
            isPinned: item.isPinned,
            isArchived: false,
            isRead: false,
            isTrash: false,
            createdAt: now - index * 60000,
            updatedAt: now - index * 60000
          };
        });

        await db.links.bulkAdd(linksToAdd);
        if (customUserLinks.length > 0) {
          await db.links.bulkAdd(
            customUserLinks.map((u) => {
              const oldColName = u.collectionId ? existingColNameById.get(u.collectionId) : undefined;
              const { id: _ignoredId, ...rest } = u;
              return {
                ...rest,
                collectionId: oldColName ? colMap.get(oldColName) || null : null
              };
            })
          );
        }
        await db.settings.put({ key: 'seed_version', value: CURRENT_SEED_VERSION });
    });
  } else if (needsIncrementalSync) {
      // Eksik hazır kayıtları ekle; var olan hiçbir kayda dokunma
      await db.transaction('rw', db.links, db.collections, db.tags, db.settings, async () => {
        const now = Date.now();
        const urls = new Set((await db.links.toArray()).map((l) => l.url));
        const eksik = SEED_LINKS.filter((s) => !urls.has(s.url));
        const colMap = new Map<string, number>();
        (await db.collections.toArray()).forEach((c) => { if (c.id) colMap.set(c.name, c.id); });
        const gerek = new Set(eksik.map((s) => s.categoryName));
        for (const c of SEED_COLLECTIONS) {
          if (colMap.has(c.name) || !gerek.has(c.name)) continue;
          colMap.set(c.name, (await db.collections.add({ name: c.name, description: c.description, color: c.color, icon: c.icon, createdAt: now })) as number);
        }
        const adlar = new Set((await db.tags.toArray()).map((t) => t.name));
        await db.tags.bulkAdd(Array.from(new Set(SEED_TAGS.map((t) => t.name))).filter((n) => !adlar.has(n)).map((name) => ({ name, color: '#38bdf8' })));
        await db.links.bulkAdd(eksik.map((item, i) => ({
          url: item.url,
          title: item.title,
          description: item.description,
          collectionId: colMap.get(item.categoryName) || null,
          tags: item.tags,
          thumbnail: item.thumbnail,
          views: item.views,
          commentsCount: item.commentsCount,
          authorName: item.authorName,
          rss: resolveRss(item.url) || undefined,
          notes: item.color ? `Özgün Renk: ${item.color}` : '',
          isPinned: item.isPinned,
          isArchived: false,
          isRead: false,
          isTrash: false,
          createdAt: now - (i + 1) * 60000,
          updatedAt: now - (i + 1) * 60000
        })));
        await db.settings.put({ key: 'seed_version', value: CURRENT_SEED_VERSION });
      });
  }
}

/** Sonradan eklenen hazır bağlantı: yalnız bir kez eklenir, kişi silerse geri gelmez. */
async function birKez(anahtar: string, is: () => Promise<void>) {
  try {
    if (await db.settings.get(anahtar)) return;
    await is();
    await db.settings.put({ key: anahtar, value: true });
  } catch {
    // ignore
  }
}

export async function initializeDatabase() {
  await seedSavedMainData();

  // JobStep.io kontrolü ve eklenmesi (Mevcut kullanıcı verilerini koruyarak garanti ekleme)
  await birKez('ek_jobstep', async () => {
    const existingJobstep = await db.links.where('url').equals('https://www.jobstep.io/').or('url').equals('https://www.jobstep.io').first();
    if (!existingJobstep) {
      const aiCol = await db.collections.where('name').equals('AI').first();
      await db.links.add({
        url: 'https://www.jobstep.io/',
        title: 'JobStep',
        description: 'JobStep - Yapay zeka destekli CV hazırlama, ATS uyumluluk analizi ve iş başvuru takip platformu.',
        collectionId: aiCol ? aiCol.id! : null,
        tags: ['ai', 'kariyer', 'cv', 'araçlar'],
        views: 182,
        commentsCount: 4,
        authorName: 'NEGRONN',
        notes: 'Özgün Renk: #0ea5e9',
        isPinned: false,
        isArchived: false,
        isRead: false,
        isTrash: false,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
    }
  });

  // NoSignups.net kontrolü ve eklenmesi (Mevcut kullanıcı verilerini koruyarak garanti ekleme)
  await birKez('ek_nosignups', async () => {
    const existingNosignups = await db.links.where('url').equals('https://nosignups.net/').or('url').equals('https://nosignups.net').first();
    if (!existingNosignups) {
      const araclarCol = await db.collections.where('name').equals('Araçlar').first();
      await db.links.add({
        url: 'https://nosignups.net/',
        title: 'NoSignups',
        description: 'NoSignups - Kayıt ve üyelik gerektirmeyen, doğrudan tarayıcıda çalışan açık kaynaklı web araçları ve servisler dizini.',
        collectionId: araclarCol ? araclarCol.id! : null,
        tags: ['araclar', 'tools', 'web'],
        views: 220,
        commentsCount: 4,
        authorName: 'NEGRONN',
        notes: 'Özgün Renk: #10b981',
        isPinned: false,
        isArchived: false,
        isRead: false,
        isTrash: false,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
    }
  });

  // Otomatik RSS Akış Çözücü Göçü (Eski veya RSS'i boş siteleri otomatik tarar)
  try {
    const rssMigration = await db.settings.get('rss_migration_v1');
    if (!rssMigration) {
      const allLinks = await db.links.toArray();
      const updates: Promise<number>[] = [];
      for (const link of allLinks) {
        if (!link.rss && link.id) {
          const autoRss = resolveRss(link.url);
          if (autoRss) {
            updates.push(db.links.update(link.id, { rss: autoRss }));
          }
        }
      }
      if (updates.length > 0) {
        await Promise.all(updates);
      }
      await db.settings.put({ key: 'rss_migration_v1', value: true });
    }
  } catch {
    // ignore
  }
}

export async function resetDatabase() {
  await seedSavedMainData(true);
}
