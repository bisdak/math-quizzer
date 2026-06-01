-- Math Quizzer Schema

-- Question Templates table
CREATE TABLE question_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template TEXT NOT NULL,
  solution_template TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('add', 'subtract', 'multiply', 'divide')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quizzes table
CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 10,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles table (for admin role)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Quiz Questions table
CREATE TABLE quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES question_templates(id),
  template TEXT NOT NULL,
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  correct_answer INTEGER NOT NULL,
  user_answer INTEGER,
  is_correct BOOLEAN DEFAULT FALSE,
  solution_template TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_quizzes_user_id ON quizzes(user_id);
CREATE INDEX idx_quizzes_created_at ON quizzes(created_at DESC);
CREATE INDEX idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);
CREATE INDEX idx_question_templates_difficulty ON question_templates(difficulty);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;

-- Profiles: users can view their own
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Profiles: users can insert their own (handled by trigger, but allow explicit too)
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Question templates are readable by all authenticated users
CREATE POLICY "Templates readable by authenticated users"
  ON question_templates FOR SELECT
  TO authenticated
  USING (true);

-- Admins can insert templates
CREATE POLICY "Admins can insert templates"
  ON question_templates FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Admins can update templates
CREATE POLICY "Admins can update templates"
  ON question_templates FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Admins can delete templates
CREATE POLICY "Admins can delete templates"
  ON question_templates FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Quizzes: users can only access their own
CREATE POLICY "Users can view own quizzes"
  ON quizzes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quizzes"
  ON quizzes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Quiz questions: users can only access their own via quiz ownership
CREATE POLICY "Users can view own quiz questions"
  ON quiz_questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quizzes
      WHERE quizzes.id = quiz_questions.quiz_id
      AND quizzes.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own quiz questions"
  ON quiz_questions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM quizzes
      WHERE quizzes.id = quiz_questions.quiz_id
      AND quizzes.user_id = auth.uid()
    )
  );

-- Seed Question Templates

-- Easy (1-10)
INSERT INTO question_templates (template, solution_template, operation, difficulty) VALUES
('There were {x} pizzas in total at the pizza shop. A customer bought {y} pizza. How many pizzas are left?', 'x - y', 'subtract', 'easy'),
('A bakery made {x} cupcakes. They sold {y} of them. How many cupcakes are left?', 'x - y', 'subtract', 'easy'),
('There are {x} students in a class. {y} more students join. How many students are there now?', 'x + y', 'add', 'easy'),
('Tom has {x} apples. He gives {y} to his friend. How many apples does Tom have left?', 'x - y', 'subtract', 'easy'),
('A jar has {x} cookies. You add {y} more cookies. How many cookies are in the jar now?', 'x + y', 'add', 'easy'),
('There are {x} birds on a tree. {y} more birds fly in. How many birds are on the tree now?', 'x + y', 'add', 'easy');

-- Medium (10-50)
INSERT INTO question_templates (template, solution_template, operation, difficulty) VALUES
('A farmer has {x} apples. He gives {y} to his neighbor. How many apples does he have left?', 'x - y', 'subtract', 'medium'),
('A store had {x} toys. They bought {y} more. How many toys do they have now?', 'x + y', 'add', 'medium'),
('There are {x} cookies in a jar. {y} cookies are eaten each day. How many cookies are left?', 'x - y', 'subtract', 'medium'),
('A school has {x} desks. Each classroom needs {y} desks. How many classrooms can be furnished?', 'x / y', 'divide', 'medium'),
('A box has {x} chocolates. You give {y} to each of your friends. How many chocolates are left?', 'x - y', 'subtract', 'medium'),
('There are {x} seats in a theater. {y} more seats are added. How many seats are there now?', 'x + y', 'add', 'medium');

-- Hard (50-200)
INSERT INTO question_templates (template, solution_template, operation, difficulty) VALUES
('A truck carries {x} boxes. It makes {y} trips. How many boxes are delivered in total?', 'x * y', 'multiply', 'hard'),
('A warehouse has {x} items. They ship {y} items per day. How many days to ship everything?', 'x / y', 'divide', 'hard'),
('A factory produces {x} widgets per day. How many widgets do they produce in {y} days?', 'x * y', 'multiply', 'hard'),
('A farmer has {x} acres of land. He divides it into plots of {y} acres each. How many plots does he have?', 'x / y', 'divide', 'hard'),
('A store earns {x} dollars per day. How much do they earn in {y} days?', 'x * y', 'multiply', 'hard'),
('There are {x} students taking an exam. If {y} students fail, how many students pass?', 'x - y', 'subtract', 'hard');
