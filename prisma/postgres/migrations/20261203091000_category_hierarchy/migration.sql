-- Keep the existing French category names, but align the hierarchy with the
-- simplified catalogue structure: Accessories > Jewelry / Jewelry Sets & more.

UPDATE "Category"
SET "parentId" = (SELECT "id" FROM "Category" WHERE "slug" = 'accessories'),
    "sortOrder" = 0
WHERE "slug" = 'jewelry';

UPDATE "Category"
SET "parentId" = (SELECT "id" FROM "Category" WHERE "slug" = 'accessories'),
    "sortOrder" = 1
WHERE "slug" = 'jewelry-sets-bundles';

UPDATE "Category"
SET "sortOrder" = 0,
    "description" = 'Bijoux, sacs et touches finales.'
WHERE "slug" = 'accessories';

UPDATE "Category" SET "sortOrder" = 2 WHERE "slug" = 'bags';
UPDATE "Category" SET "sortOrder" = 3 WHERE "slug" = 'hair-accessories';
UPDATE "Category" SET "sortOrder" = 4 WHERE "slug" = 'hair-brushes';
UPDATE "Category" SET "sortOrder" = 5 WHERE "slug" = 'other-accessories';
UPDATE "Category" SET "sortOrder" = 1 WHERE "slug" = 'perfumes';
UPDATE "Category" SET "sortOrder" = 2 WHERE "slug" = 'beauty';
