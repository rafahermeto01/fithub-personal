
-- Seed exercise_library with 50+ popular exercises
INSERT INTO public.exercise_library (name, muscle_group, equipment, video_url) VALUES
-- Peito
('Supino Reto com Barra', 'Peito', 'Barra e Banco', 'https://www.youtube.com/watch?v=rT7DgCr-3pg'),
('Supino Inclinado com Halteres', 'Peito', 'Halteres e Banco Inclinado', 'https://www.youtube.com/watch?v=8iPEnn-ltC8'),
('Supino Declinado com Barra', 'Peito', 'Barra e Banco Declinado', NULL),
('Crucifixo com Halteres', 'Peito', 'Halteres e Banco', NULL),
('Crossover', 'Peito', 'Polia/Cabo', NULL),
('Flexão de Braço', 'Peito', 'Peso Corporal', NULL),
-- Costas
('Puxada Frontal', 'Costas', 'Polia Alta', 'https://www.youtube.com/watch?v=CAwf7n6Luuc'),
('Remada Curvada com Barra', 'Costas', 'Barra', 'https://www.youtube.com/watch?v=FWJR5Ve8bnQ'),
('Remada Unilateral com Halter', 'Costas', 'Halter e Banco', NULL),
('Puxada Triângulo', 'Costas', 'Polia Alta', NULL),
('Remada Cavalinho', 'Costas', 'Máquina', NULL),
('Pullover com Halter', 'Costas', 'Halter e Banco', NULL),
('Barra Fixa', 'Costas', 'Barra Fixa', NULL),
-- Ombros
('Desenvolvimento com Halteres', 'Ombros', 'Halteres', 'https://www.youtube.com/watch?v=qEwKCR5JCog'),
('Desenvolvimento Militar com Barra', 'Ombros', 'Barra', NULL),
('Elevação Lateral', 'Ombros', 'Halteres', 'https://www.youtube.com/watch?v=3VcKaXpzqRo'),
('Elevação Frontal', 'Ombros', 'Halteres', NULL),
('Crucifixo Inverso', 'Ombros', 'Halteres ou Máquina', NULL),
('Encolhimento com Halteres', 'Ombros', 'Halteres', NULL),
-- Bíceps
('Rosca Direta com Barra', 'Bíceps', 'Barra', 'https://www.youtube.com/watch?v=kwG2ipFRgFo'),
('Rosca Alternada com Halteres', 'Bíceps', 'Halteres', NULL),
('Rosca Martelo', 'Bíceps', 'Halteres', NULL),
('Rosca Scott', 'Bíceps', 'Barra W e Banco Scott', NULL),
('Rosca Concentrada', 'Bíceps', 'Halter', NULL),
-- Tríceps
('Tríceps Pulley', 'Tríceps', 'Polia/Cabo', 'https://www.youtube.com/watch?v=2-LAMcpzODU'),
('Tríceps Testa com Barra', 'Tríceps', 'Barra W', NULL),
('Tríceps Francês com Halter', 'Tríceps', 'Halter', NULL),
('Mergulho em Paralelas', 'Tríceps', 'Paralelas', NULL),
('Tríceps Coice', 'Tríceps', 'Halter', NULL),
-- Antebraço
('Rosca Punho', 'Antebraço', 'Barra ou Halteres', NULL),
('Rosca Punho Invertida', 'Antebraço', 'Barra ou Halteres', NULL),
-- Abdômen
('Abdominal Crunch', 'Abdômen', 'Peso Corporal', NULL),
('Prancha Isométrica', 'Abdômen', 'Peso Corporal', NULL),
('Abdominal Infra (Elevação de Pernas)', 'Abdômen', 'Peso Corporal', NULL),
('Abdominal Oblíquo', 'Abdômen', 'Peso Corporal', NULL),
('Roda Abdominal (Ab Wheel)', 'Abdômen', 'Roda Abdominal', NULL),
-- Quadríceps
('Agachamento Livre com Barra', 'Quadríceps', 'Barra e Rack', 'https://www.youtube.com/watch?v=ultWZbUMPL8'),
('Leg Press 45°', 'Quadríceps', 'Máquina Leg Press', 'https://www.youtube.com/watch?v=IZxyjW7MPJQ'),
('Cadeira Extensora', 'Quadríceps', 'Máquina Extensora', NULL),
('Agachamento Hack', 'Quadríceps', 'Máquina Hack', NULL),
('Afundo (Lunge)', 'Quadríceps', 'Halteres ou Barra', NULL),
('Agachamento Búlgaro', 'Quadríceps', 'Halteres e Banco', NULL),
-- Posterior
('Mesa Flexora', 'Posterior', 'Máquina Flexora', NULL),
('Stiff com Barra', 'Posterior', 'Barra', 'https://www.youtube.com/watch?v=1ZXobu7JvvE'),
('Cadeira Flexora', 'Posterior', 'Máquina Flexora', NULL),
('Levantamento Terra', 'Posterior', 'Barra', NULL),
-- Glúteos
('Hip Thrust', 'Glúteos', 'Barra e Banco', 'https://www.youtube.com/watch?v=SEdqd1n0cvg'),
('Elevação Pélvica', 'Glúteos', 'Peso Corporal', NULL),
('Abdução de Quadril na Máquina', 'Glúteos', 'Máquina Abdutora', NULL),
('Glúteo no Cabo (Kickback)', 'Glúteos', 'Polia/Cabo', NULL),
-- Panturrilha
('Panturrilha em Pé na Máquina', 'Panturrilha', 'Máquina', NULL),
('Panturrilha Sentado', 'Panturrilha', 'Máquina', NULL),
('Panturrilha no Leg Press', 'Panturrilha', 'Máquina Leg Press', NULL),
-- Cardio
('Esteira (Corrida/Caminhada)', 'Cardio', 'Esteira', NULL),
('Bicicleta Ergométrica', 'Cardio', 'Bicicleta', NULL),
('Elíptico/Transport', 'Cardio', 'Elíptico', NULL),
('Pular Corda', 'Cardio', 'Corda', NULL),
-- Alongamento
('Alongamento de Peitorais', 'Alongamento', 'Nenhum', NULL),
('Alongamento de Isquiotibiais', 'Alongamento', 'Nenhum', NULL),
('Alongamento de Quadríceps', 'Alongamento', 'Nenhum', NULL),
('Alongamento de Ombros e Deltóides', 'Alongamento', 'Nenhum', NULL)
ON CONFLICT DO NOTHING;
