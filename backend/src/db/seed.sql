-- Himalaya Book Store — Seed Data

-- GENRES
INSERT INTO genres (name, slug) VALUES
  ('Fiction',              'fiction'),
  ('Non-Fiction',          'non-fiction'),
  ('Science Fiction',      'science-fiction'),
  ('Fantasy',              'fantasy'),
  ('Mystery & Thriller',   'mystery-thriller'),
  ('Romance',              'romance'),
  ('Biography',            'biography'),
  ('History',              'history'),
  ('Self-Help',            'self-help'),
  ('Business & Finance',   'business-finance'),
  ('Children',             'children'),
  ('Comics & Manga',       'comics-manga'),
  ('Poetry',               'poetry'),
  ('Travel',               'travel'),
  ('Science & Technology', 'science-technology')
ON CONFLICT (slug) DO NOTHING;

-- ADMIN USER (password: password)
INSERT INTO users (name, email, password_hash, role, phone) VALUES
  ('Himalaya Admin', 'admin@himalayabooks.com',
   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
   'admin', '+91-9876543210')
ON CONFLICT (email) DO NOTHING;

-- SAMPLE CUSTOMERS FOR REVIEWS
INSERT INTO users (name, email, password_hash, role, phone) VALUES
  ('Priya Sharma', 'priya@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '+91-9999999999'),
  ('Rajesh Kumar', 'rajesh@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '+91-8888888888'),
  ('Ananya Singh', 'ananya@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '+91-7777777777'),
  ('Vikram Patel', 'vikram@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '+91-6666666666')
ON CONFLICT (email) DO NOTHING;

-- SAMPLE BOOKS
INSERT INTO books (title, author, publisher, isbn, description, price, mrp, genre_id, pages, language, is_featured, stock, sold_count, cover_image) VALUES
(
  'The Alchemist',
  'Paulo Coelho',
  'HarperOne',
  '9780062315007',
  'A magical story about Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure. His quest will lead him to riches far different — and far more satisfying — than he ever imagined.',
  350.00, 499.00,
  (SELECT id FROM genres WHERE slug='fiction'),
  208, 'English', TRUE, 45, 312,
  'https://picsum.photos/400/600?random=1'
),
(
  'Atomic Habits',
  'James Clear',
  'Avery Publishing',
  '9780735211292',
  'No matter your goals, Atomic Habits offers a proven framework for improving every day. James Clear reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
  549.00, 799.00,
  (SELECT id FROM genres WHERE slug='self-help'),
  320, 'English', TRUE, 60, 489,
  'https://picsum.photos/400/600?random=2'
),
(
  'Rich Dad Poor Dad',
  'Robert T. Kiyosaki',
  'Plata Publishing',
  '9781612680194',
  'Rich Dad Poor Dad is Robert''s story of growing up with two dads — his real father and the father of his best friend, his rich dad — and the ways in which both men shaped his thoughts about money and investing.',
  399.00, 550.00,
  (SELECT id FROM genres WHERE slug='business-finance'),
  336, 'English', TRUE, 38, 267,
  'https://picsum.photos/400/600?random=3'
),
(
  'Harry Potter and the Philosopher''s Stone',
  'J.K. Rowling',
  'Bloomsbury',
  '9781408855898',
  'Harry Potter has never even heard of Hogwarts when the letters start dropping on the doormat at number four, Privet Drive. Addressed in green ink on yellowish parchment with a purple seal, they are swiftly confiscated by his horrible aunt and uncle.',
  499.00, 699.00,
  (SELECT id FROM genres WHERE slug='fantasy'),
  352, 'English', TRUE, 55, 601,
  'https://picsum.photos/400/600?random=4'
),
(
  'The Great Gatsby',
  'F. Scott Fitzgerald',
  'Scribner',
  '9780743273565',
  'The Great Gatsby is a 1925 novel by American writer F. Scott Fitzgerald. Set in the Jazz Age on Long Island, near New York City, the novel depicts first-person narrator Nick Carraway''s interactions with mysterious millionaire Jay Gatsby.',
  299.00, 399.00,
  (SELECT id FROM genres WHERE slug='fiction'),
  180, 'English', FALSE, 22, 145,
  'https://picsum.photos/400/600?random=5'
),
(
  'Sapiens: A Brief History of Humankind',
  'Yuval Noah Harari',
  'Harper',
  '9780062316110',
  'In Sapiens, Dr Yuval Noah Harari spans the whole of human history, from the very first humans to walk the earth to the radical — and sometimes devastating — breakthroughs of the Cognitive, Agricultural and Scientific Revolutions.',
  599.00, 799.00,
  (SELECT id FROM genres WHERE slug='history'),
  443, 'English', TRUE, 30, 378,
  'https://picsum.photos/400/600?random=6'
),
(
  'The Hitchhiker''s Guide to the Galaxy',
  'Douglas Adams',
  'Pan Books',
  '9780330258647',
  'It''s an ordinary Thursday lunchtime for Arthur Dent until his house gets demolished. The Earth follows shortly after to make way for a new hyperspace express route, and his friend Ford Prefect reveals that he has been a researcher for that wholly remarkable book The Hitchhiker''s Guide to the Galaxy.',
  350.00, 499.00,
  (SELECT id FROM genres WHERE slug='science-fiction'),
  193, 'English', FALSE, 18, 89,
  'https://picsum.photos/400/600?random=7'
),
(
  'Murder on the Orient Express',
  'Agatha Christie',
  'Collins Crime Club',
  '9780007119318',
  'Just after midnight, a snowdrift stops the Orient Express in its tracks. The luxurious train is surprisingly full for the time of year. But by morning there is one passenger fewer. An American tycoon lies dead in his compartment, stabbed a dozen times, his door locked from the inside.',
  320.00, 450.00,
  (SELECT id FROM genres WHERE slug='mystery-thriller'),
  256, 'English', FALSE, 25, 134,
  'https://picsum.photos/400/600?random=8'
),
(
  'Wings of Fire',
  'A.P.J. Abdul Kalam',
  'Universities Press',
  '9788173711466',
  'Wings of Fire is an autobiography of A. P. J. Abdul Kalam, former President of India, which was written by Arun Tiwari. The book covers the early life of Kalam, from his childhood in Rameswaram to his work at ISRO and DRDO.',
  250.00, 350.00,
  (SELECT id FROM genres WHERE slug='biography'),
  196, 'English', TRUE, 70, 523,
  'https://picsum.photos/400/600?random=9'
),
(
  'The Psychology of Money',
  'Morgan Housel',
  'Harriman House',
  '9780857197689',
  'Doing well with money isn''t necessarily about what you know. It''s about how you behave. And behavior is hard to teach, even to really smart people. Money — investing, personal finance, and business decisions — is typically taught as a math-based field.',
  499.00, 699.00,
  (SELECT id FROM genres WHERE slug='business-finance'),
  256, 'English', TRUE, 42, 298,
  'https://picsum.photos/400/600?random=10'
),
(
  'Ikigai: The Japanese Secret to a Long and Happy Life',
  'Héctor García',
  'Penguin Life',
  '9780143130727',
  'Ikigai is the Japanese concept of finding purpose — your reason to get up in the morning. According to the Japanese, everyone has an ikigai. And finding it requires a patient search within oneself.',
  399.00, 499.00,
  (SELECT id FROM genres WHERE slug='self-help'),
  208, 'English', FALSE, 35, 201,
  'https://picsum.photos/400/600?random=11'
),
(
  'Dune',
  'Frank Herbert',
  'Chilton Books',
  '9780441013593',
  'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only substance of value is the "spice" melange.',
  599.00, 799.00,
  (SELECT id FROM genres WHERE slug='science-fiction'),
  688, 'English', TRUE, 20, 156,
  'https://picsum.photos/400/600?random=12'
),
(
  'The Diary of a Young Girl',
  'Anne Frank',
  'Bantam Books',
  '9780553296983',
  'In July 1942, thirteen-year-old Anne Frank and her family went into hiding in Nazi-occupied Amsterdam. For the next two years, Anne kept a diary that has since become one of the most compelling and widely read accounts of the Holocaust.',
  280.00, 399.00,
  (SELECT id FROM genres WHERE slug='biography'),
  283, 'English', FALSE, 28, 178,
  'https://picsum.photos/400/600?random=13'
),
(
  'To Kill a Mockingbird',
  'Harper Lee',
  'J. B. Lippincott & Co.',
  '9780061935466',
  'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. To Kill A Mockingbird became both an instant bestseller and a critical success when it was first published in 1960.',
  349.00, 499.00,
  (SELECT id FROM genres WHERE slug='fiction'),
  336, 'English', FALSE, 15, 112,
  'https://picsum.photos/400/600?random=14'
),
(
  'Think and Grow Rich',
  'Napoleon Hill',
  'The Ralston Society',
  '9781585424337',
  'Think and Grow Rich has been called the "Granddaddy of All Motivational Literature." It was the first book to boldly ask, "What makes a winner?" The man who asked and listened for the answer, Napoleon Hill, is now counted in the top ranks of the world''s winners himself.',
  299.00, 399.00,
  (SELECT id FROM genres WHERE slug='self-help'),
  320, 'English', FALSE, 50, 267,
  'https://picsum.photos/400/600?random=15'
),
(
  'The Art of War',
  'Sun Tzu',
  'Various',
  '9781590302255',
  'The Art of War is an ancient Chinese military treatise dating from the Late Spring and Autumn Period. The work, which is attributed to the ancient Chinese military strategist Sun Tzu, is composed of 13 chapters.',
  199.00, 299.00,
  (SELECT id FROM genres WHERE slug='history'),
  128, 'English', FALSE, 40, 189,
  'https://picsum.photos/400/600?random=16'
),
(
  'One Hundred Years of Solitude',
  'Gabriel García Márquez',
  'Harper & Row',
  '9780060883287',
  'One Hundred Years of Solitude is the story of seven generations of the Buendía family in the town of Macondo. It is a rich and brilliant chronicle of life and death, and the tragicomedy of humankind.',
  450.00, 599.00,
  (SELECT id FROM genres WHERE slug='fiction'),
  422, 'English', FALSE, 12, 78,
  'https://picsum.photos/400/600?random=17'
),
(
  'The Subtle Art of Not Giving a F*ck',
  'Mark Manson',
  'HarperOne',
  '9780062457714',
  'In this generation-defining self-help guide, a superstar blogger cuts through the crap to show us how to stop trying to be "positive" all the time so that we can truly become better, happier people.',
  449.00, 599.00,
  (SELECT id FROM genres WHERE slug='self-help'),
  224, 'English', FALSE, 33, 234,
  'https://picsum.photos/400/600?random=18'
),
(
  'Good to Great',
  'Jim Collins',
  'HarperBusiness',
  '9780066620992',
  'The Challenge Built to Last, the defining management study of the nineties, showed how great companies triumph over time and how long-term sustained performance can be engineered into the DNA of an enterprise from the very beginning.',
  499.00, 699.00,
  (SELECT id FROM genres WHERE slug='business-finance'),
  320, 'English', FALSE, 18, 95,
  'https://picsum.photos/400/600?random=19'
),
(
  'The Lean Startup',
  'Eric Ries',
  'Crown Business',
  '9780307887894',
  'Most startups fail. But many of those failures are preventable. The Lean Startup is a new approach being adopted across the globe, changing the way companies are built and new products are launched.',
  549.00, 749.00,
  (SELECT id FROM genres WHERE slug='business-finance'),
  336, 'English', FALSE, 22, 143,
  'https://picsum.photos/400/600?random=20'
),
(
  'The Midnight Library',
  'Matt Haig',
  'Canongate Books',
  '9781786892737',
  'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. To see how things would be if you had made other choices.',
  399.00, 549.00,
  (SELECT id FROM genres WHERE slug='fiction'),
  304, 'English', TRUE, 28, 187,
  'https://picsum.photos/400/600?random=21'
),
(
  'A Brief History of Time',
  'Stephen Hawking',
  'Bantam Books',
  '9780553380163',
  'Was there a beginning of time? Could time run backwards? Is the universe infinite or does it have boundaries? These are just some of the questions considered in an internationally acclaimed masterpiece by one of the world''s greatest thinkers.',
  450.00, 599.00,
  (SELECT id FROM genres WHERE slug='science-technology'),
  212, 'English', FALSE, 20, 112,
  'https://picsum.photos/400/600?random=22'
),
(
  'Educated',
  'Tara Westover',
  'Random House',
  '9780399590504',
  'An unforgettable memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University.',
  499.00, 699.00,
  (SELECT id FROM genres WHERE slug='biography'),
  352, 'English', FALSE, 16, 98,
  'https://picsum.photos/400/600?random=23'
),
(
  'The Lord of the Rings',
  'J.R.R. Tolkien',
  'Allen & Unwin',
  '9780261103252',
  'The Lord of the Rings is a trilogy of epic fantasy novels by J. R. R. Tolkien. It tells the story of hobbit Frodo Baggins and his companions on their quest to destroy the One Ring to defeat the Dark Lord Sauron.',
  799.00, 999.00,
  (SELECT id FROM genres WHERE slug='fantasy'),
  1178, 'English', TRUE, 14, 267,
  'https://picsum.photos/400/600?random=24'
);

-- SAMPLE COUPON
INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_uses, is_active) VALUES
  ('HIMALAYA10', 'percent', 10.00, 500.00, 100, TRUE),
  ('WELCOME50',  'flat',    50.00, 300.00, 50,  TRUE),
  ('BOOKS20',    'percent', 20.00, 1000.00, 30, TRUE)
ON CONFLICT (code) DO NOTHING;

-- SAMPLE REVIEWS
-- The Alchemist (id will be fetched dynamically, using UUID generation for demo)
INSERT INTO reviews (book_id, user_id, rating, title, body) VALUES
  ((SELECT id FROM books WHERE title='The Alchemist' LIMIT 1),
   (SELECT id FROM users WHERE email='priya@example.com' LIMIT 1),
   5, 'Life-changing book!', 'An absolutely beautiful story about following your dreams. Every page is filled with wisdom.'),

  ((SELECT id FROM books WHERE title='The Alchemist' LIMIT 1),
   (SELECT id FROM users WHERE email='rajesh@example.com' LIMIT 1),
   4, 'Inspiring and thought-provoking', 'Great book for reflection. The message resonates deeply.'),

-- Atomic Habits
  ((SELECT id FROM books WHERE title='Atomic Habits' LIMIT 1),
   (SELECT id FROM users WHERE email='priya@example.com' LIMIT 1),
   5, 'Essential read for self-improvement', 'Practical strategies that actually work. Changed my daily routine!'),

  ((SELECT id FROM books WHERE title='Atomic Habits' LIMIT 1),
   (SELECT id FROM users WHERE email='ananya@example.com' LIMIT 1),
   5, 'Best habits book', 'Clear, actionable advice. Highly recommend!'),

-- Harry Potter
  ((SELECT id FROM books WHERE title='Harry Potter and the Philosopher''s Stone' LIMIT 1),
   (SELECT id FROM users WHERE email='rajesh@example.com' LIMIT 1),
   5, 'Classic magic adventure', 'The book that started it all! Magical and engaging.'),

  ((SELECT id FROM books WHERE title='Harry Potter and the Philosopher''s Stone' LIMIT 1),
   (SELECT id FROM users WHERE email='vikram@example.com' LIMIT 1),
   4, 'Great for all ages', 'Perfect blend of wonder and adventure.'),

-- Dune
  ((SELECT id FROM books WHERE title='Dune' LIMIT 1),
   (SELECT id FROM users WHERE email='ananya@example.com' LIMIT 1),
   5, 'Epic sci-fi masterpiece', 'Complex world-building and unforgettable characters. A must-read!'),

-- The Midnight Library
  ((SELECT id FROM books WHERE title='The Midnight Library' LIMIT 1),
   (SELECT id FROM users WHERE email='priya@example.com' LIMIT 1),
   4, 'Thought-provoking', 'Makes you think about life choices in a beautiful way.'),

-- Rich Dad Poor Dad
  ((SELECT id FROM books WHERE title='Rich Dad Poor Dad' LIMIT 1),
   (SELECT id FROM users WHERE email='vikram@example.com' LIMIT 1),
   5, 'Eye-opening financial perspective', 'Changed my thinking about money and investments.'),

-- Sapiens
  ((SELECT id FROM books WHERE title='Sapiens: A Brief History of Humankind' LIMIT 1),
   (SELECT id FROM users WHERE email='ananya@example.com' LIMIT 1),
   5, 'Brilliant perspective on humanity', 'Fascinating journey through human history. Highly engaging!'),

-- The Great Gatsby
  ((SELECT id FROM books WHERE title='The Great Gatsby' LIMIT 1),
   (SELECT id FROM users WHERE email='rajesh@example.com' LIMIT 1),
   4, 'American classic', 'Beautifully written. A timeless exploration of wealth and dreams.')
ON CONFLICT (book_id, user_id) DO NOTHING;
