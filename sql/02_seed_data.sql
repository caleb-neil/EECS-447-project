-- seed data for the library management system database

BEGIN;

INSERT INTO patron (patron_id, first_name, last_name, email, password_hash, account_status, membership_date, phone)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 'Olivia', 'Martinez', 'olivia.martinez@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2026-04-16', '(785) 555-0637'),
    (2, 'Liam', 'Johnson', 'liam.johnson@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'suspended', '2025-09-01', '(785) 555-0521'),
    (3, 'Emma', 'Nguyen', 'emma.nguyen@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-09-08', '(785) 555-0486'),
    (4, 'Noah', 'Patel', 'noah.patel@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2024-09-29', NULL),
    (5, 'Ava', 'Thompson', 'ava.thompson@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2023-04-15', '(785) 555-0562'),
    (6, 'Ethan', 'Garcia', 'ethan.garcia@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-04-28', NULL),
    (7, 'Sophia', 'Kim', 'sophia.kim@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2026-03-13', '(785) 555-0987'),
    (8, 'Mason', 'Brown', 'mason.brown@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-06-21', NULL),
    (9, 'Isabella', 'Davis', 'isabella.davis@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-01-19', '(785) 555-0358'),
    (10, 'Lucas', 'Wilson', 'lucas.wilson@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2026-05-10', '(785) 555-0452'),
    (11, 'Mia', 'Anderson', 'mia.anderson@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-06-20', NULL),
    (12, 'Elijah', 'Taylor', 'elijah.taylor@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2025-02-06', '(785) 555-0909'),
    (13, 'Amelia', 'Moore', 'amelia.moore@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2023-12-06', NULL),
    (14, 'James', 'Jackson', 'james.jackson@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2023-11-12', '(785) 555-0499'),
    (15, 'Harper', 'White', 'harper.white@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2024-01-13', '(785) 555-0248'),
    (16, 'Benjamin', 'Harris', 'benjamin.harris@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'active', '2023-11-19', '(785) 555-0127'),
    (17, 'Evelyn', 'Clark', 'evelyn.clark@example.com', '$2b$12$TADAVnviC9wHbb96MOBT9.rvzfL2294SUqc0LwrfcBa9NpetxETJW', 'active', '2026-02-17', NULL),
    (18, 'Henry', 'Lewis', 'henry.lewis@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'suspended', '2025-10-30', '(785) 555-0764'),
    (19, 'Abigail', 'Walker', 'abigail.walker@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'closed', '2023-12-13', '(785) 555-0232'),
    (20, 'Jack', 'Hall', 'jack.hall@example.com', '$2b$10$p3U95M6xxDRjjYFYkS770.8dJogZoddCu/Xbbi7/ELK1ltEDOF7n6', 'closed', '2024-12-06', '(785) 555-0500');

INSERT INTO librarian (admin_id, first_name, last_name, email, password_hash, role, hire_date)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 'Parker', 'Reynolds', 'parker.reynolds@library.example.com', '$2b$12$QtxZLfivE2y4rKdV5xwK5O9IMUI/okI.S9LuBHebzXewMMPxdl2Ui', 'administrator', '2019-09-12'),
    (2, 'Caleb', 'Neil', 'caleb.neil@library.example.com', '$2b$12$QtxZLfivE2y4rKdV5xwK5O9IMUI/okI.S9LuBHebzXewMMPxdl2Ui', 'administrator', '2024-08-15'),
    (3, 'Priya', 'Shah', 'priya.shah@library.example.com', '$2b$12$QtxZLfivE2y4rKdV5xwK5O9IMUI/okI.S9LuBHebzXewMMPxdl2Ui', 'librarian', '2023-01-23'),
    (4, 'Marcus', 'Bell', 'marcus.bell@library.example.com', '$2b$12$QtxZLfivE2y4rKdV5xwK5O9IMUI/okI.S9LuBHebzXewMMPxdl2Ui', 'librarian', '2022-07-13'),
    (5, 'Dana', 'Ortiz', 'dana.ortiz@library.example.com', '$2b$12$QtxZLfivE2y4rKdV5xwK5O9IMUI/okI.S9LuBHebzXewMMPxdl2Ui', 'librarian', '2022-04-29');

INSERT INTO media_item (media_id, title, author, publisher, publication_date, media_type, status, date_added)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 'To Kill a Mockingbird', 'Harper Lee', 'J. B. Lippincott & Co.', '1960-07-11', 'book', 'circulating', '2024-09-21'),
    (2, '1984', 'George Orwell', 'Secker & Warburg', '1949-06-08', 'book', 'circulating', '2022-09-24'),
    (3, 'Pride and Prejudice', 'Jane Austen', 'T. Egerton', '1813-01-28', 'book', 'circulating', '2024-09-03'),
    (4, 'The Great Gatsby', 'F. Scott Fitzgerald', 'Charles Scribner''s Sons', '1925-04-10', 'book', 'circulating', '2024-04-13'),
    (5, 'Moby-Dick', 'Herman Melville', 'Harper & Brothers', '1851-10-18', 'book', 'circulating', '2024-01-12'),
    (6, 'The Catcher in the Rye', 'J. D. Salinger', 'Little, Brown and Company', '1951-07-16', 'book', 'circulating', '2024-10-18'),
    (7, 'Brave New World', 'Aldous Huxley', 'Chatto & Windus', '1932-08-30', 'book', 'circulating', '2023-04-11'),
    (8, 'The Hobbit', 'J. R. R. Tolkien', 'George Allen & Unwin', '1937-09-21', 'book', 'circulating', '2024-11-26'),
    (9, 'Fahrenheit 451', 'Ray Bradbury', 'Ballantine Books', '1953-10-19', 'book', 'circulating', '2023-04-22'),
    (10, 'Jane Eyre', 'Charlotte Brontë', 'Smith, Elder & Co.', '1847-10-16', 'book', 'circulating', '2022-10-26'),
    (11, 'Frankenstein', 'Mary Shelley', 'Lackington, Hughes, Harding, Mavor & Jones', '1818-01-01', 'book', 'circulating', '2024-09-21'),
    (12, 'Dune', 'Frank Herbert', 'Chilton Books', '1965-08-01', 'book', 'repair', '2025-10-29'),
    (13, 'Slaughterhouse-Five', 'Kurt Vonnegut', 'Delacorte', '1969-03-31', 'book', 'circulating', '2024-09-24'),
    (14, 'Beloved', 'Toni Morrison', 'Alfred A. Knopf', '1987-09-02', 'book', 'circulating', '2025-08-02'),
    (15, 'The Road', 'Cormac McCarthy', 'Alfred A. Knopf', '2006-09-26', 'book', 'circulating', '2025-09-04'),
    (16, 'Sapiens', 'Yuval Noah Harari', 'Harper', '2015-02-10', 'book', 'circulating', '2023-08-26'),
    (17, 'Educated', 'Tara Westover', 'Random House', '2018-02-20', 'book', 'circulating', '2024-04-27'),
    (18, 'The Martian', 'Andy Weir', 'Crown Publishing', '2014-02-11', 'book', 'circulating', '2023-10-21'),
    (19, 'Project Hail Mary', 'Andy Weir', 'Ballantine Books', '2021-05-04', 'book', 'circulating', '2024-12-06'),
    (20, 'Neuromancer', 'William Gibson', 'Ace Books', '1984-07-01', 'book', 'circulating', '2025-06-21'),
    (21, 'The Left Hand of Darkness', 'Ursula K. Le Guin', 'Ace Books', '1969-03-01', 'book', 'circulating', '2024-10-04'),
    (22, 'Catch-22', 'Joseph Heller', 'Simon & Schuster', '1961-11-10', 'book', 'circulating', '2022-04-13'),
    (23, 'Of Mice and Men', 'John Steinbeck', 'Covici Friede', '1937-02-25', 'book', 'circulating', '2023-01-31'),
    (24, 'The Handmaid''s Tale', 'Margaret Atwood', 'McClelland & Stewart', '1985-08-17', 'book', 'circulating', '2024-12-06'),
    (25, 'One Hundred Years of Solitude', 'Gabriel García Márquez', 'Harper & Row', '1970-01-01', 'book', 'circulating', '2024-12-01'),
    (26, 'Things Fall Apart', 'Chinua Achebe', 'William Heinemann', '1958-06-17', 'book', 'circulating', '2025-03-25'),
    (27, 'The Alchemist', 'Paulo Coelho', 'HarperOne', '1993-05-01', 'book', 'circulating', '2022-12-11'),
    (28, 'Introduction to Algorithms', 'Thomas H. Cormen', 'MIT Press', '2009-07-31', 'book', 'circulating', '2025-09-30'),
    (29, 'Database System Concepts', 'Abraham Silberschatz', 'McGraw-Hill', '2019-02-28', 'book', 'circulating', '2022-08-19'),
    (30, 'Clean Code', 'Robert C. Martin', 'Prentice Hall', '2008-08-01', 'book', 'circulating', '2025-10-17'),
    (31, 'The Pragmatic Programmer', 'David Thomas', 'Addison-Wesley', '2019-09-13', 'book', 'circulating', '2023-04-09'),
    (32, 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'O''Reilly Media', '2017-03-16', 'book', 'circulating', '2023-06-07'),
    (33, 'A Brief History of Time', 'Stephen Hawking', 'Bantam Books', '1988-04-01', 'book', 'lost', '2023-02-20'),
    (34, 'Cosmos', 'Carl Sagan', 'Random House', '1980-10-01', 'book', 'circulating', '2023-07-04'),
    (35, 'The Immortal Life of Henrietta Lacks', 'Rebecca Skloot', 'Crown Publishing', '2010-02-02', 'book', 'circulating', '2025-04-28'),
    (36, 'Becoming', 'Michelle Obama', 'Crown Publishing', '2018-11-13', 'book', 'circulating', '2023-12-05'),
    (37, 'The Wright Brothers', 'David McCullough', 'Simon & Schuster', '2015-05-05', 'book', 'circulating', '2023-03-13'),
    (38, 'Gone Girl', 'Gillian Flynn', 'Crown Publishing', '2012-05-24', 'book', 'circulating', '2025-01-31'),
    (39, 'The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Norstedts Förlag', '2005-08-01', 'book', 'circulating', '2024-04-25'),
    (40, 'Where the Crawdads Sing', 'Delia Owens', 'G. P. Putnam''s Sons', '2018-08-14', 'book', 'circulating', '2024-02-06'),
    (41, 'The Kite Runner', 'Khaled Hosseini', 'Riverhead Books', '2003-05-29', 'book', 'circulating', '2025-05-07'),
    (42, 'Life of Pi', 'Yann Martel', 'Knopf Canada', '2001-09-11', 'book', 'circulating', '2023-05-03'),
    (43, 'The Book Thief', 'Markus Zusak', 'Alfred A. Knopf', '2005-09-01', 'book', 'circulating', '2025-03-11'),
    (44, 'The Hunger Games', 'Suzanne Collins', 'Scholastic Press', '2008-09-14', 'book', 'circulating', '2023-03-24'),
    (45, 'Harry Potter and the Sorcerer''s Stone', 'J. K. Rowling', 'Scholastic', '1998-09-01', 'book', 'circulating', '2026-01-21'),
    (46, 'The Giver', 'Lois Lowry', 'Houghton Mifflin', '1993-04-26', 'book', 'circulating', '2025-01-04'),
    (47, 'Charlotte''s Web', 'E. B. White', 'Harper & Brothers', '1952-10-15', 'book', 'withdrawn', '2022-11-28'),
    (48, 'Matilda', 'Roald Dahl', 'Jonathan Cape', '1988-10-01', 'book', 'circulating', '2023-06-14'),
    (49, 'The Name of the Wind', 'Patrick Rothfuss', 'DAW Books', '2007-03-27', 'book', 'circulating', '2025-04-03'),
    (50, 'Circe', 'Madeline Miller', 'Little, Brown and Company', '2018-04-10', 'book', 'circulating', '2024-10-12'),
    (51, 'National Geographic', NULL, 'National Geographic Society', '2025-07-01', 'magazine', 'circulating', '2025-08-12'),
    (52, 'National Geographic', NULL, 'National Geographic Society', '2025-08-01', 'magazine', 'circulating', '2022-12-06'),
    (53, 'National Geographic', NULL, 'National Geographic Society', '2025-09-01', 'magazine', 'circulating', '2025-02-11'),
    (54, 'National Geographic', NULL, 'National Geographic Society', '2025-10-01', 'magazine', 'circulating', '2025-06-19'),
    (55, 'National Geographic', NULL, 'National Geographic Society', '2025-11-01', 'magazine', 'repair', '2023-10-05'),
    (56, 'Wired', NULL, 'Condé Nast', '2025-07-01', 'magazine', 'circulating', '2023-12-24'),
    (57, 'Wired', NULL, 'Condé Nast', '2025-08-01', 'magazine', 'circulating', '2024-03-17'),
    (58, 'Wired', NULL, 'Condé Nast', '2025-09-01', 'magazine', 'circulating', '2022-06-18'),
    (59, 'Wired', NULL, 'Condé Nast', '2025-10-01', 'magazine', 'circulating', '2022-12-05'),
    (60, 'Wired', NULL, 'Condé Nast', '2025-11-01', 'magazine', 'circulating', '2025-05-22'),
    (61, 'Scientific American', NULL, 'Springer Nature', '2025-07-01', 'magazine', 'circulating', '2024-05-01'),
    (62, 'Scientific American', NULL, 'Springer Nature', '2025-08-01', 'magazine', 'circulating', '2023-01-07'),
    (63, 'Scientific American', NULL, 'Springer Nature', '2025-09-01', 'magazine', 'circulating', '2022-08-02'),
    (64, 'Scientific American', NULL, 'Springer Nature', '2025-10-01', 'magazine', 'circulating', '2023-11-21'),
    (65, 'Scientific American', NULL, 'Springer Nature', '2025-11-01', 'magazine', 'circulating', '2026-01-14'),
    (66, 'The Economist', NULL, 'The Economist Group', '2025-09-01', 'magazine', 'circulating', '2023-10-19'),
    (67, 'The Economist', NULL, 'The Economist Group', '2025-09-08', 'magazine', 'circulating', '2023-04-15'),
    (68, 'The Economist', NULL, 'The Economist Group', '2025-09-15', 'magazine', 'circulating', '2025-01-23'),
    (69, 'The Economist', NULL, 'The Economist Group', '2025-09-22', 'magazine', 'circulating', '2022-11-11'),
    (70, 'The Economist', NULL, 'The Economist Group', '2025-09-29', 'magazine', 'circulating', '2022-08-13'),
    (71, 'Time', NULL, 'Time USA, LLC', '2025-09-01', 'magazine', 'circulating', '2022-06-26'),
    (72, 'Time', NULL, 'Time USA, LLC', '2025-09-08', 'magazine', 'circulating', '2024-05-30'),
    (73, 'Time', NULL, 'Time USA, LLC', '2025-09-15', 'magazine', 'circulating', '2023-04-02'),
    (74, 'Time', NULL, 'Time USA, LLC', '2025-09-22', 'magazine', 'circulating', '2024-12-09'),
    (75, 'Time', NULL, 'Time USA, LLC', '2025-09-29', 'magazine', 'circulating', '2025-12-05'),
    (76, 'The Shawshank Redemption', 'Frank Darabont', 'Columbia Pictures', '1994-09-23', 'movie', 'circulating', '2025-06-04'),
    (77, 'The Godfather', 'Francis Ford Coppola', 'Paramount Pictures', '1972-03-24', 'movie', 'circulating', '2025-11-17'),
    (78, 'Pulp Fiction', 'Quentin Tarantino', 'Miramax', '1994-10-14', 'movie', 'circulating', '2025-02-25'),
    (79, 'The Dark Knight', 'Christopher Nolan', 'Warner Bros.', '2008-07-18', 'movie', 'circulating', '2024-04-08'),
    (80, 'Schindler''s List', 'Steven Spielberg', 'Universal Pictures', '1993-12-15', 'movie', 'circulating', '2023-03-13'),
    (81, 'Forrest Gump', 'Robert Zemeckis', 'Paramount Pictures', '1994-07-06', 'movie', 'circulating', '2022-06-09'),
    (82, 'Inception', 'Christopher Nolan', 'Warner Bros.', '2010-07-16', 'movie', 'circulating', '2022-11-14'),
    (83, 'The Matrix', 'Lana and Lilly Wachowski', 'Warner Bros.', '1999-03-31', 'movie', 'circulating', '2022-07-01'),
    (84, 'Parasite', 'Bong Joon-ho', 'Neon', '2019-10-11', 'movie', 'circulating', '2023-04-21'),
    (85, 'Spirited Away', 'Hayao Miyazaki', 'Toho', '2001-07-20', 'movie', 'circulating', '2024-07-14'),
    (86, 'Casablanca', 'Michael Curtiz', 'Warner Bros.', '1943-01-23', 'movie', 'circulating', '2023-05-24'),
    (87, 'Jaws', 'Steven Spielberg', 'Universal Pictures', '1975-06-20', 'movie', 'circulating', '2024-05-25'),
    (88, 'Alien', 'Ridley Scott', '20th Century Fox', '1979-05-25', 'movie', 'circulating', '2025-04-27'),
    (89, 'Blade Runner', 'Ridley Scott', 'Warner Bros.', '1982-06-25', 'movie', 'repair', '2024-04-22'),
    (90, 'Back to the Future', 'Robert Zemeckis', 'Universal Pictures', '1985-07-03', 'movie', 'circulating', '2024-04-01'),
    (91, 'The Silence of the Lambs', 'Jonathan Demme', 'Orion Pictures', '1991-02-14', 'movie', 'circulating', '2025-01-02'),
    (92, 'Gladiator', 'Ridley Scott', 'DreamWorks', '2000-05-05', 'movie', 'circulating', '2022-08-11'),
    (93, 'Interstellar', 'Christopher Nolan', 'Paramount Pictures', '2014-11-07', 'movie', 'circulating', '2024-05-08'),
    (94, 'Whiplash', 'Damien Chazelle', 'Sony Pictures Classics', '2014-10-10', 'movie', 'circulating', '2025-03-15'),
    (95, 'La La Land', 'Damien Chazelle', 'Lionsgate', '2016-12-09', 'movie', 'circulating', '2022-12-13'),
    (96, 'Get Out', 'Jordan Peele', 'Universal Pictures', '2017-02-24', 'movie', 'circulating', '2025-07-16'),
    (97, 'Everything Everywhere All at Once', 'Daniel Kwan and Daniel Scheinert', 'A24', '2022-03-25', 'movie', 'circulating', '2025-08-29'),
    (98, 'Mad Max: Fury Road', 'George Miller', 'Warner Bros.', '2015-05-15', 'movie', 'circulating', '2024-08-08'),
    (99, 'Moonlight', 'Barry Jenkins', 'A24', '2016-10-21', 'movie', 'circulating', '2023-07-12'),
    (100, 'The Grand Budapest Hotel', 'Wes Anderson', 'Fox Searchlight Pictures', '2014-03-28', 'movie', 'circulating', '2023-07-10');

INSERT INTO book (isbn, media_id)
VALUES
    ('9782679399715', 1),  -- To Kill a Mockingbird
    ('9786914997629', 2),  -- 1984
    ('9781229807328', 3),  -- Pride and Prejudice
    ('9786359552100', 4),  -- The Great Gatsby
    ('9789451256662', 5),  -- Moby-Dick
    ('9789954642184', 6),  -- The Catcher in the Rye
    ('9789517991605', 7),  -- Brave New World
    ('9781965546802', 8),  -- The Hobbit
    ('9785799233075', 9),  -- Fahrenheit 451
    ('9786286921147', 10),  -- Jane Eyre
    ('9784229694059', 11),  -- Frankenstein
    ('9787841645799', 12),  -- Dune
    ('9782021041668', 13),  -- Slaughterhouse-Five
    ('9787715960287', 14),  -- Beloved
    ('9786659644154', 15),  -- The Road
    ('9787274979577', 16),  -- Sapiens
    ('9784170824017', 17),  -- Educated
    ('9788859265672', 18),  -- The Martian
    ('9787119714189', 19),  -- Project Hail Mary
    ('9789895073719', 20),  -- Neuromancer
    ('9782169053547', 21),  -- The Left Hand of Darkness
    ('9788854010024', 22),  -- Catch-22
    ('9781320909570', 23),  -- Of Mice and Men
    ('9789105129540', 24),  -- The Handmaid's Tale
    ('9781798248942', 25),  -- One Hundred Years of Solitude
    ('9782382994023', 26),  -- Things Fall Apart
    ('9787461362823', 27),  -- The Alchemist
    ('9784390484879', 28),  -- Introduction to Algorithms
    ('9786238950713', 29),  -- Database System Concepts
    ('9785627281162', 30),  -- Clean Code
    ('9780714340210', 31),  -- The Pragmatic Programmer
    ('9789057180873', 32),  -- Designing Data-Intensive Applications
    ('9785672148441', 33),  -- A Brief History of Time
    ('9788116938691', 34),  -- Cosmos
    ('9788324904853', 35),  -- The Immortal Life of Henrietta Lacks
    ('9781531693121', 36),  -- Becoming
    ('9785848236255', 37),  -- The Wright Brothers
    ('9786516966009', 38),  -- Gone Girl
    ('9789307518098', 39),  -- The Girl with the Dragon Tattoo
    ('9789933828899', 40),  -- Where the Crawdads Sing
    ('9783951363707', 41),  -- The Kite Runner
    ('9781196964208', 42),  -- Life of Pi
    ('9784197040841', 43),  -- The Book Thief
    ('9781992992702', 44),  -- The Hunger Games
    ('9786790675215', 45),  -- Harry Potter and the Sorcerer's Stone
    ('9781255088234', 46),  -- The Giver
    ('9783597921095', 47),  -- Charlotte's Web
    ('9787513206099', 48),  -- Matilda
    ('9783894860820', 49),  -- The Name of the Wind
    ('9781154528183', 50);  -- Circe

INSERT INTO magazine (media_id, issue_number, volume, frequency)
VALUES
    (51, 7, 248, 'monthly'),  -- National Geographic
    (52, 8, 248, 'monthly'),  -- National Geographic
    (53, 9, 248, 'monthly'),  -- National Geographic
    (54, 10, 248, 'monthly'),  -- National Geographic
    (55, 11, 248, 'monthly'),  -- National Geographic
    (56, 7, 33, 'monthly'),  -- Wired
    (57, 8, 33, 'monthly'),  -- Wired
    (58, 9, 33, 'monthly'),  -- Wired
    (59, 10, 33, 'monthly'),  -- Wired
    (60, 11, 33, 'monthly'),  -- Wired
    (61, 7, 333, 'monthly'),  -- Scientific American
    (62, 8, 333, 'monthly'),  -- Scientific American
    (63, 9, 333, 'monthly'),  -- Scientific American
    (64, 10, 333, 'monthly'),  -- Scientific American
    (65, 11, 333, 'monthly'),  -- Scientific American
    (66, 40, 456, 'weekly'),  -- The Economist
    (67, 41, 456, 'weekly'),  -- The Economist
    (68, 42, 456, 'weekly'),  -- The Economist
    (69, 43, 456, 'weekly'),  -- The Economist
    (70, 44, 456, 'weekly'),  -- The Economist
    (71, 10, 206, 'weekly'),  -- Time
    (72, 11, 206, 'weekly'),  -- Time
    (73, 12, 206, 'weekly'),  -- Time
    (74, 13, 206, 'weekly'),  -- Time
    (75, 14, 206, 'weekly');  -- Time

INSERT INTO movie (media_id)
VALUES
    (76),  -- The Shawshank Redemption
    (77),  -- The Godfather
    (78),  -- Pulp Fiction
    (79),  -- The Dark Knight
    (80),  -- Schindler's List
    (81),  -- Forrest Gump
    (82),  -- Inception
    (83),  -- The Matrix
    (84),  -- Parasite
    (85),  -- Spirited Away
    (86),  -- Casablanca
    (87),  -- Jaws
    (88),  -- Alien
    (89),  -- Blade Runner
    (90),  -- Back to the Future
    (91),  -- The Silence of the Lambs
    (92),  -- Gladiator
    (93),  -- Interstellar
    (94),  -- Whiplash
    (95),  -- La La Land
    (96),  -- Get Out
    (97),  -- Everything Everywhere All at Once
    (98),  -- Mad Max: Fury Road
    (99),  -- Moonlight
    (100);  -- The Grand Budapest Hotel

INSERT INTO checkout (checkout_id, patron_id, media_id, checkout_date, due_date, return_date)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 2, 73, '2025-10-11 10:00:00', '2025-10-25 10:00:00', '2025-10-22 11:45:00'),  -- Time
    (2, 19, 27, '2025-11-13 10:00:00', '2025-11-27 10:00:00', '2025-11-28 15:30:00'),  -- The Alchemist
    (3, 18, 31, '2025-11-14 10:00:00', '2025-11-28 10:00:00', '2025-11-25 10:15:00'),  -- The Pragmatic Programmer
    (4, 18, 50, '2025-12-13 10:00:00', '2025-12-27 10:00:00', '2025-12-16 12:00:00'),  -- Circe
    (5, 19, 80, '2025-12-27 10:00:00', '2026-01-03 10:00:00', '2026-01-04 10:45:00'),  -- Schindler's List
    (6, 20, 8, '2026-02-06 10:00:00', '2026-02-20 10:00:00', '2026-02-15 14:45:00'),  -- The Hobbit
    (7, 5, 4, '2026-02-21 10:00:00', '2026-03-07 10:00:00', '2026-02-26 12:45:00'),  -- The Great Gatsby
    (8, 9, 24, '2026-02-26 10:00:00', '2026-03-12 10:00:00', '2026-03-10 17:30:00'),  -- The Handmaid's Tale
    (9, 20, 42, '2026-03-01 10:00:00', '2026-03-15 10:00:00', '2026-03-08 12:00:00'),  -- Life of Pi
    (10, 5, 48, '2026-03-27 10:00:00', '2026-04-10 10:00:00', '2026-03-31 16:00:00'),  -- Matilda
    (11, 6, 10, '2026-05-01 10:00:00', '2026-05-15 10:00:00', '2026-05-08 15:00:00'),  -- Jane Eyre
    (12, 14, 77, '2026-05-13 10:00:00', '2026-05-20 10:00:00', '2026-05-16 17:15:00'),  -- The Godfather
    (13, 13, 23, '2026-05-31 10:00:00', '2026-06-14 10:00:00', '2026-06-16 16:15:00'),  -- Of Mice and Men
    (14, 1, 95, '2026-06-05 10:00:00', '2026-06-12 10:00:00', '2026-06-14 14:45:00'),  -- La La Land
    (15, 12, 48, '2026-06-13 10:00:00', '2026-06-27 10:00:00', '2026-06-29 13:00:00'),  -- Matilda
    (16, 17, 23, '2026-06-22 10:00:00', '2026-07-06 10:00:00', '2026-06-29 15:00:00'),  -- Of Mice and Men
    (17, 14, 99, '2026-06-22 10:00:00', '2026-06-29 10:00:00', '2026-06-26 11:30:00'),  -- Moonlight
    (18, 3, 45, '2026-07-02 10:00:00', '2026-07-16 10:00:00', '2026-07-14 11:15:00'),  -- Harry Potter and the Sorcerer's Stone
    (19, 3, 28, '2026-08-03 10:00:00', '2026-08-17 10:00:00', '2026-08-18 13:45:00'),  -- Introduction to Algorithms
    (20, 12, 97, '2026-08-08 10:00:00', '2026-08-15 10:00:00', '2026-08-14 17:30:00'),  -- Everything Everywhere All at Once
    (21, 10, 84, '2026-08-15 10:00:00', '2026-08-22 10:00:00', '2026-08-19 17:45:00'),  -- Parasite
    (22, 5, 71, '2026-09-08 10:00:00', '2026-09-22 10:00:00', '2026-09-19 11:15:00'),  -- Time
    (23, 8, 27, '2026-09-12 10:00:00', '2026-09-26 10:00:00', '2026-09-27 10:15:00'),  -- The Alchemist
    (24, 7, 90, '2026-09-15 10:00:00', '2026-09-22 10:00:00', '2026-09-21 12:00:00'),  -- Back to the Future
    (25, 13, 6, '2026-09-17 10:00:00', '2026-10-01 10:00:00', '2026-09-25 09:15:00'),  -- The Catcher in the Rye
    (26, 1, 50, '2026-09-19 10:00:00', '2026-10-03 10:00:00', '2026-10-03 13:30:00'),  -- Circe
    (27, 5, 94, '2026-09-25 10:00:00', '2026-10-02 10:00:00', '2026-10-04 11:45:00'),  -- Whiplash
    (28, 10, 58, '2026-09-27 10:00:00', '2026-10-11 10:00:00', '2026-10-11 09:30:00'),  -- Wired
    (29, 18, 60, '2026-10-19 10:00:00', '2026-11-02 10:00:00', '2026-10-28 13:00:00'),  -- Wired
    (30, 2, 48, '2026-10-20 10:00:00', '2026-11-03 10:00:00', NULL),  -- Matilda
    (31, 7, 99, '2026-10-26 10:00:00', '2026-11-02 10:00:00', NULL),  -- Moonlight
    (32, 20, 46, '2026-10-26 10:00:00', '2026-11-09 10:00:00', '2026-10-31 11:15:00'),  -- The Giver
    (33, 8, 39, '2026-10-27 10:00:00', '2026-11-10 10:00:00', NULL),  -- The Girl with the Dragon Tattoo
    (34, 13, 73, '2026-11-03 10:00:00', '2026-11-17 10:00:00', NULL),  -- Time
    (35, 4, 84, '2026-11-11 10:00:00', '2026-11-18 10:00:00', NULL),  -- Parasite
    (36, 11, 50, '2026-11-30 10:00:00', '2026-12-14 10:00:00', NULL),  -- Circe
    (37, 3, 90, '2026-11-30 10:00:00', '2026-12-07 10:00:00', NULL),  -- Back to the Future
    (38, 12, 13, '2026-11-30 10:00:00', '2026-12-14 10:00:00', NULL),  -- Slaughterhouse-Five
    (39, 9, 15, '2026-12-01 10:00:00', '2026-12-15 10:00:00', NULL),  -- The Road
    (40, 10, 58, '2026-12-01 10:00:00', '2026-12-15 10:00:00', NULL),  -- Wired
    (41, 1, 67, '2026-12-02 10:00:00', '2026-12-16 10:00:00', NULL),  -- The Economist
    (42, 5, 26, '2026-12-02 10:00:00', '2026-12-16 10:00:00', NULL);  -- Things Fall Apart

INSERT INTO reservation (reservation_id, patron_id, media_id, reservation_date, status)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 7, 31, '2026-06-02 11:45:00', 'expired'),  -- The Pragmatic Programmer
    (2, 13, 74, '2026-06-22 17:30:00', 'fulfilled'),  -- Time
    (3, 14, 95, '2026-08-26 10:45:00', 'fulfilled'),  -- La La Land
    (4, 13, 82, '2026-10-05 09:30:00', 'cancelled'),  -- Inception
    (5, 2, 69, '2026-10-07 15:00:00', 'cancelled'),  -- The Economist
    (6, 15, 60, '2026-10-13 15:30:00', 'expired'),  -- Wired
    (7, 9, 79, '2026-10-21 10:30:00', 'fulfilled'),  -- The Dark Knight
    (8, 5, 73, '2026-11-08 16:15:00', 'pending'),  -- Time
    (9, 3, 39, '2026-11-22 14:30:00', 'pending'),  -- The Girl with the Dragon Tattoo
    (10, 13, 84, '2026-11-29 09:00:00', 'pending'),  -- Parasite
    (11, 6, 15, '2026-12-01 16:00:00', 'pending'),  -- The Road
    (12, 10, 26, '2026-12-02 12:00:00', 'pending'),  -- Things Fall Apart
    (13, 14, 67, '2026-12-02 13:30:00', 'pending');  -- The Economist

INSERT INTO manages (admin_id, media_id)
VALUES
    (1, 1),
    (1, 2),
    (3, 3),
    (5, 3),
    (4, 4),
    (1, 5),
    (5, 6),
    (3, 7),
    (5, 7),
    (3, 8),
    (1, 9),
    (3, 9),
    (3, 10),
    (3, 11),
    (3, 12),
    (3, 13),
    (1, 14),
    (1, 15),
    (1, 16),
    (3, 17),
    (3, 18),
    (4, 19),
    (1, 20),
    (5, 20),
    (4, 21),
    (4, 22),
    (5, 22),
    (4, 23),
    (3, 24),
    (4, 24),
    (5, 25),
    (1, 26),
    (2, 26),
    (5, 27),
    (3, 28),
    (3, 29),
    (3, 30),
    (3, 31),
    (5, 31),
    (4, 32),
    (2, 33),
    (1, 34),
    (3, 35),
    (2, 36),
    (1, 37),
    (1, 38),
    (5, 39),
    (4, 40),
    (1, 41),
    (3, 41),
    (1, 42),
    (5, 42),
    (3, 43),
    (2, 44),
    (5, 45),
    (1, 46),
    (3, 47),
    (5, 48),
    (5, 49),
    (3, 50),
    (4, 51),
    (5, 51),
    (5, 52),
    (4, 53),
    (3, 54),
    (5, 55),
    (1, 56),
    (2, 56),
    (4, 57),
    (4, 58),
    (1, 59),
    (3, 59),
    (3, 60),
    (3, 61),
    (4, 61),
    (2, 62),
    (4, 62),
    (3, 63),
    (2, 64),
    (1, 65),
    (4, 66),
    (3, 67),
    (3, 68),
    (3, 69),
    (4, 69),
    (5, 70),
    (3, 71),
    (1, 72),
    (1, 73),
    (5, 73),
    (5, 74),
    (1, 75),
    (3, 75),
    (5, 76),
    (1, 77),
    (3, 77),
    (5, 78),
    (5, 79),
    (1, 80),
    (3, 80),
    (4, 81),
    (1, 82),
    (3, 82),
    (2, 83),
    (4, 84),
    (4, 85),
    (4, 86),
    (1, 87),
    (2, 87),
    (1, 88),
    (1, 89),
    (4, 89),
    (1, 90),
    (2, 91),
    (4, 92),
    (1, 93),
    (4, 93),
    (1, 94),
    (3, 95),
    (3, 96),
    (5, 96),
    (4, 97),
    (1, 98),
    (4, 98),
    (2, 99),
    (3, 100);

SELECT setval(pg_get_serial_sequence('patron', 'patron_id'),          (SELECT MAX(patron_id) FROM patron))           AS patron_seq,
       setval(pg_get_serial_sequence('librarian', 'admin_id'),         (SELECT MAX(admin_id) FROM librarian))         AS librarian_seq,
       setval(pg_get_serial_sequence('media_item', 'media_id'),        (SELECT MAX(media_id) FROM media_item))        AS media_item_seq,
       setval(pg_get_serial_sequence('checkout', 'checkout_id'),       (SELECT MAX(checkout_id) FROM checkout))       AS checkout_seq,
       setval(pg_get_serial_sequence('reservation', 'reservation_id'), (SELECT MAX(reservation_id) FROM reservation)) AS reservation_seq;

COMMIT;
