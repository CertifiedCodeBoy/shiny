-- Give the homepage Autres tile a catalogue image like the other roots.

UPDATE "Category"
SET "image" = 'https://images.pexels.com/photos/18031833/pexels-photo-18031833.jpeg?auto=compress&cs=tinysrgb&w=1200'
WHERE "slug" = 'others';
