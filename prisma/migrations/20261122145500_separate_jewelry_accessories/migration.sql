UPDATE "Category"
SET "parentId" = NULL,
    "sortOrder" = 0
WHERE "slug" = 'jewelry';

UPDATE "Category"
SET "description" = 'Bags, hair brushes and finishing touches.',
    "image" = 'https://images.pexels.com/photos/135620/pexels-photo-135620.jpeg?auto=compress&cs=tinysrgb&w=1200',
    "sortOrder" = 1
WHERE "slug" = 'accessories';

UPDATE "Category"
SET "sortOrder" = 2
WHERE "slug" = 'perfumes';

UPDATE "Category"
SET "sortOrder" = 3
WHERE "slug" = 'beauty';

UPDATE "Category"
SET "description" = 'Accessories beyond bags and hair care.',
    "sortOrder" = 4
WHERE "slug" = 'other-accessories';

INSERT INTO "Category" (
    "id",
    "slug",
    "name",
    "description",
    "image",
    "active",
    "sortOrder",
    "parentId",
    "createdAt",
    "updatedAt"
)
SELECT
    'cat-hair-brushes',
    'hair-brushes',
    'Hair Brushes',
    'Brushes and styling tools for everyday hair care.',
    'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200',
    1,
    3,
    (SELECT "id" FROM "Category" WHERE "slug" = 'accessories'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE "slug" = 'hair-brushes'
);
