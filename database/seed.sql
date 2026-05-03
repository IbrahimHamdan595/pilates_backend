-- ============================================================
-- Pelates Clinic — Seed Data
-- Run AFTER schema.sql
-- ============================================================

-- ============================================================
-- SERVICES
-- ============================================================

INSERT INTO services (name, description, price, duration, category, is_active) VALUES
  ('Reformer Pilates', 'Full-body workout using the reformer machine to build strength, flexibility, and body awareness.', 75.00, 55, 'Reformer', TRUE),
  ('Private Session', 'One-on-one personalized Pilates session tailored to your goals and fitness level.', 120.00, 60, 'Private', TRUE),
  ('Rehabilitation', 'Specialised rehabilitation sessions designed with physiotherapy principles for injury recovery.', 95.00, 60, 'Rehab', TRUE),
  ('Mat Pilates', 'Classical mat-based Pilates focusing on core strength, posture, and breathing.', 45.00, 45, 'Group', TRUE),
  ('Post-Natal Pilates', 'Gentle, guided Pilates program for mothers in the post-natal recovery phase.', 65.00, 50, 'Specialised', TRUE),
  ('Sports Recovery', 'Targeted sessions for athletes combining Pilates and recovery techniques.', 90.00, 60, 'Specialised', TRUE);

-- ============================================================
-- TESTIMONIALS
-- ============================================================

INSERT INTO testimonials (author_name, content, rating, is_featured) VALUES
  ('Sara M.', 'Pelates completely transformed my posture. After just 2 months of reformer sessions, my back pain is gone. The trainers are incredibly knowledgeable.', 5, TRUE),
  ('Nour K.', 'After my knee surgery, the rehabilitation program here was exactly what I needed. Professional, caring, and results-driven.', 5, TRUE),
  ('Lara H.', 'Best investment I have made in my health. The post-natal sessions helped me regain my strength and confidence.', 5, TRUE),
  ('Ahmad B.', 'As an athlete, the sports recovery sessions have been a game changer. I recover faster and perform better.', 5, TRUE),
  ('Maya S.', 'The private sessions are worth every penny. My trainer tailors everything to my specific needs and goals.', 5, FALSE),
  ('Rami T.', 'Modern facility, expert trainers, and a truly premium experience. Highly recommend Pelates to anyone in Beirut.', 5, TRUE);
