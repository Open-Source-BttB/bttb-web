--  postgres database structure for the project


users {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    age INT NOT NULL,
    gender VARCHAR(255) NOT NULL,
    phone_number VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

user_roles {
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

user_to_roles {
    id INT PRIMARY KEY UUID,
    user_id UUID NOT NULL REFERENCES users(id),
    role_id INT NOT NULL REFERENCES user_roles(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

user_logins {
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id UUID NOT NULL REFERENCES users(id),
    login_at TIMESTAMP DEFAULT NOW(),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

surveys {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

survey_questions {
    id INT PRIMARY KEY AUTO_INCREMENT,
    survey_id UUID NOT NULL REFERENCES surveys(id),
    question VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

survey_question_options {
    id INT PRIMARY KEY AUTO_INCREMENT,
    survey_question_id INT NOT NULL REFERENCES survey_questions(id),
    option VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

survey_answers {
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id UUID NOT NULL REFERENCES users(id),
    survey_id UUID NOT NULL REFERENCES surveys(id),
    survey_question_id INT NOT NULL REFERENCES survey_questions(id),
    answer VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

agents {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255) NULL,
    personality TEXT NULL,
    is_public BOOLEAN DEFAULT FALSE,
    is_stock BOOLEAN DEFAULT FALSE,
    is_markeplace BOOLEAN DEFAULT FALSE,
    llm_config JSONB NULL,


    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

chat_agents {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255) NULL,
    is_public BOOLEAN DEFAULT FALSE,
    is_stock BOOLEAN DEFAULT FALSE,
    is_markeplace BOOLEAN DEFAULT FALSE,
    llm_config JSONB NULL,

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

chat_folders {
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id UUID NOT NULL REFERENCES users(id),
    chat_agent_id UUID NOT NULL REFERENCES chat_agents(id),
    parent_id INT REFERENCES chat_folders(id),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

chat_conversations {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    chat_agent_id UUID NOT NULL REFERENCES chat_agents(id),
    chat_folder_id INT REFERENCES chat_folders(id),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

chat_messages {
    id INT PRIMARY KEY AUTO_INCREMENT,
    conversation_id UUID NOT NULL REFERENCES chat_conversations(id),
    role VARCHAR(255) NOT NULL,
    message VARCHAR(255) NOT NULL,
    was_spoken BOOLEAN DEFAULT FALSE,
    tokens_count INT NOT NULL,
    summarized BOOLEAN DEFAULT FALSE,
    summarized_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

yt_playlists {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ytid UUID NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

yt_videos {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ytid UUID NOT NULL UNIQUE,
    playlist_id UUID NULL REFERENCES yt_playlists(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(255) NOT NULL,
    duration INT NOT NULL,
    order_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

workouts {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    uname VARCHAR(255) NOT NULL,
    description TEXT,
    playlist_id UUID REFERENCES yt_playlists(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}

workout_steps {
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    workout_id UUID NOT NULL REFERENCES workouts(id),
    yt_video_id UUID NOT NULL REFERENCES yt_videos(id),
    order_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
}



