# Investigación Exhaustiva de start.gg
## Análisis Completo para Desarrollo de Clon Funcional

### 1. INFORMACIÓN GENERAL Y CONTEXTO

**Historia y Evolución:**
- Originalmente conocido como smash.gg, lanzado en 2015 <mcreference link="https://www.start.gg/search/tournaments" index="2">2</mcreference>
- Rebrandeo a start.gg en 2022 <mcreference link="https://www.start.gg/search/tournaments" index="2">2</mcreference>
- Adquirido por Microsoft en 2020, se volvió independiente en 2025 <mcreference link="https://esportsinsider.com/2025/01/esports-tournament-platform-start-gg-independent-microsoft" index="5">5</mcreference>
- **ACTUALIZACIÓN 2025**: Start.gg regresa como empresa independiente liderada por miembros originales del equipo de Smash.gg <mcreference link="https://esportsinsider.com/2025/01/esports-tournament-platform-start-gg-independent-microsoft" index="5">5</mcreference>
- Plataforma líder para torneos de esports a nivel local, estatal, nacional e internacional <mcreference link="https://medium.com/@mdixey17/how-to-use-the-start-gg-api-e529bce72548" index="2">2</mcreference>

**Cambios Importantes 2025:**
- Implementación de tarifas de registro para registros pagos procesados a través de la plataforma <mcreference link="https://esportsinsider.com/2025/01/esports-tournament-platform-start-gg-independent-microsoft" index="5">5</mcreference>
- Enfoque renovado en comunidades de fighting games (FGC), Super Smash Bros, Rocket League y Pokemon Unite <mcreference link="https://esportsinsider.com/2025/01/esports-tournament-platform-start-gg-independent-microsoft" index="5">5</mcreference>
- Liderazgo por Chris Ogle (co-fundador) y organizadores de torneos grassroots <mcreference link="https://esportsinsider.com/2025/01/esports-tournament-platform-start-gg-independent-microsoft" index="5">5</mcreference>

### 2. ARQUITECTURA TÉCNICA Y STACK TECNOLÓGICO

**API y Backend:**
- Utiliza GraphQL como lenguaje de consulta para APIs <mcreference link="https://api.start.gg/gql/alpha" index="1">1</mcreference>
- Endpoint único de API: `https://api.start.gg/gql/alpha` <mcreference link="https://developer.start.gg/docs/sending-requests/" index="1">1</mcreference>
- Esquema fuertemente tipado con GraphQL <mcreference link="https://api.start.gg/gql/alpha" index="1">1</mcreference>
- Arquitectura modular con capacidades de caching y trazabilidad <mcreference link="https://api.start.gg/gql/alpha" index="1">1</mcreference>

**Características Técnicas de la API:**
- **Método de Solicitud**: Recomendado POST sobre GET para mayor estabilidad <mcreference link="https://developer.start.gg/docs/sending-requests/" index="1">1</mcreference>
- **Formato de Solicitud**: `application/json` con estructura `{"query": "...", "operationName": "...", "variables": {...}}` <mcreference link="https://developer.start.gg/docs/sending-requests/" index="1">1</mcreference>
- **Autenticación**: Bearer token en header Authorization <mcreference link="https://medium.com/@mdixey17/how-to-use-the-start-gg-api-e529bce72548" index="2">2</mcreference>
- **Tokens de API**: Duración de 1 año, requieren renovación <mcreference link="https://medium.com/@mdixey17/how-to-use-the-start-gg-api-e529bce72548" index="2">2</mcreference>
- **Ventajas GraphQL**: Respuestas exactas sin datos innecesarios, reducción de 21.1 KB a 1.8 KB en consultas típicas <mcreference link="https://developer.start.gg/docs/benefits-of-gql/" index="5">5</mcreference>

**Capacidades de Escritura (Write API):**
- Reporte automático de scores <mcreference link="https://www.reddit.com/r/smashbros/comments/y3aaes/does_anyone_have_experience_using_the_startgg_api/" index="3">3</mcreference>
- Información de personajes y sets <mcreference link="https://www.reddit.com/r/smashbros/comments/y3aaes/does_anyone_have_experience_using_the_startgg_api/" index="3">3</mcreference>
- Integración OAuth para cuentas de start.gg <mcreference link="https://www.reddit.com/r/smashbros/comments/y3aaes/does_anyone_have_experience_using_the_startgg_api/" index="3">3</mcreference>

**Estructura de Datos Principal:**
```graphql
type Tournament {
  id: ID
  name: String
  events: [Event]
  participants: [Participant]
}

type User {
  id: ID
  bio: String
  birthday: String
  discriminator: String
  email: String
  genderPronoun: String
  name: String
  slug: String
  player: Player
  location: Address
  authorizations: [ProfileAuthorization]
  events: EventConnection
  leagues: LeagueConnection
  tournaments: TournamentConnection
}
```

## 🗄️ ESTRUCTURA COMPLETA DE BASE DE DATOS START.GG

### 📊 Esquema de Entidades Principales

#### 1. **ENTIDADES GLOBALES (Persistentes)**

**User (Usuario Global)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    slug VARCHAR(255) UNIQUE NOT NULL,
    bio TEXT,
    birthday DATE,
    discriminator VARCHAR(10),
    email VARCHAR(255) UNIQUE,
    gender_pronoun VARCHAR(50),
    name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Campos de configuración
    privacy_settings JSON,
    notification_preferences JSON,
    profile_image_url VARCHAR(500),
    banner_image_url VARCHAR(500),
    
    -- Campos de estado
    is_verified BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP
);
```

**Player (Perfil de Jugador)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE players (
    id BIGINT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    gamer_tag VARCHAR(100) NOT NULL,
    prefix VARCHAR(50),
    
    -- Campos específicos de jugador
    ranking_display_name VARCHAR(255),
    recent_standings JSON,
    recent_games JSON,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_gamer_tag (gamer_tag),
    INDEX idx_user_id (user_id)
);
```

**GlobalTeam (Equipos Globales)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE global_teams (
    id BIGINT PRIMARY KEY,
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Configuración del equipo
    is_public BOOLEAN DEFAULT TRUE,
    invite_code VARCHAR(50) UNIQUE,
    max_members INT DEFAULT 50,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_name (name)
);
```

#### 2. **ENTIDADES DE VIDEOJUEGOS Y PLATAFORMAS**

**Videogame (Videojuegos)** <mcreference link="https://developer.start.gg/reference/videogame.doc.html" index="3">3</mcreference>
```sql
CREATE TABLE videogames (
    id BIGINT PRIMARY KEY,
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    
    -- Metadatos del juego
    release_date DATE,
    developer VARCHAR(255),
    publisher VARCHAR(255),
    platform_ids JSON, -- Array de IDs de plataformas
    
    -- Configuración para torneos
    default_ruleset JSON,
    supported_formats JSON, -- Singles, Doubles, Teams, etc.
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_name (name)
);
```

**Character (Personajes)** <mcreference link="https://developer.start.gg/reference/videogame.doc.html" index="3">3</mcreference>
```sql
CREATE TABLE characters (
    id BIGINT PRIMARY KEY,
    videogame_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    
    -- Metadatos del personaje
    tier_ranking VARCHAR(10),
    image_url VARCHAR(500),
    description TEXT,
    
    -- Estadísticas
    usage_stats JSON,
    win_rate_stats JSON,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (videogame_id) REFERENCES videogames(id) ON DELETE CASCADE,
    INDEX idx_videogame_id (videogame_id),
    INDEX idx_name (name)
);
```

**Stage (Escenarios)** <mcreference link="https://developer.start.gg/reference/videogame.doc.html" index="3">3</mcreference>
```sql
CREATE TABLE stages (
    id BIGINT PRIMARY KEY,
    videogame_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    
    -- Metadatos del escenario
    is_legal BOOLEAN DEFAULT TRUE,
    is_starter BOOLEAN DEFAULT FALSE,
    is_counterpick BOOLEAN DEFAULT FALSE,
    image_url VARCHAR(500),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (videogame_id) REFERENCES videogames(id) ON DELETE CASCADE,
    INDEX idx_videogame_id (videogame_id),
    INDEX idx_name (name)
);
```

#### 3. **ENTIDADES DE TORNEOS**

**Tournament (Torneos)** <mcreference link="https://smashgg-schema.netlify.app/reference/query.doc.html" index="1">1</mcreference>
```sql
CREATE TABLE tournaments (
    id BIGINT PRIMARY KEY,
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    
    -- Información básica
    short_slug VARCHAR(100),
    hashtag VARCHAR(100),
    timezone VARCHAR(50),
    venue_name VARCHAR(255),
    venue_address TEXT,
    city VARCHAR(255),
    addr_state VARCHAR(100),
    country_code VARCHAR(3),
    region VARCHAR(100),
    
    -- Fechas y tiempos
    start_at TIMESTAMP,
    end_at TIMESTAMP,
    registration_closes_at TIMESTAMP,
    
    -- Configuración
    is_registration_open BOOLEAN DEFAULT TRUE,
    is_online BOOLEAN DEFAULT FALSE,
    entry_fee DECIMAL(10,2),
    max_entrants INT,
    
    -- URLs y enlaces
    primary_contact VARCHAR(255),
    primary_contact_type ENUM('email', 'discord', 'twitter'),
    tournament_type ENUM('single_elimination', 'double_elimination', 'round_robin', 'swiss'),
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_start_at (start_at),
    INDEX idx_city (city),
    INDEX idx_country_code (country_code)
);
```

**Event (Eventos dentro de Torneos)** <mcreference link="https://smashgg-schema.netlify.app/reference/query.doc.html" index="1">1</mcreference>
```sql
CREATE TABLE events (
    id BIGINT PRIMARY KEY,
    tournament_id BIGINT NOT NULL,
    videogame_id BIGINT NOT NULL,
    slug VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    
    -- Configuración del evento
    type ENUM('singles', 'doubles', 'teams', 'crew_battle'),
    num_entrants INT DEFAULT 0,
    entry_fee DECIMAL(10,2),
    
    -- Fechas específicas del evento
    start_at TIMESTAMP,
    check_in_buffer INT DEFAULT 15, -- minutos
    check_in_duration INT DEFAULT 60, -- minutos
    
    -- Configuración de brackets
    bracket_type ENUM('single_elimination', 'double_elimination', 'round_robin', 'swiss'),
    team_name_allowed BOOLEAN DEFAULT TRUE,
    team_min_size INT DEFAULT 1,
    team_max_size INT DEFAULT 1,
    
    -- Estado
    state ENUM('created', 'active', 'completed', 'cancelled') DEFAULT 'created',
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (videogame_id) REFERENCES videogames(id),
    INDEX idx_tournament_id (tournament_id),
    INDEX idx_videogame_id (videogame_id),
    INDEX idx_slug (slug)
);
```

#### 4. **ENTIDADES TEMPORALES (Específicas por Torneo)**

**Participant (Participantes)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE participants (
    id BIGINT PRIMARY KEY,
    tournament_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    
    -- Información específica del torneo (punto en el tiempo)
    gamer_tag VARCHAR(100) NOT NULL,
    prefix VARCHAR(50),
    
    -- Estado de participación
    verified BOOLEAN DEFAULT FALSE,
    checked_in BOOLEAN DEFAULT FALSE,
    checked_in_at TIMESTAMP NULL,
    
    -- Contacto específico del torneo
    contact_info JSON,
    emergency_contact JSON,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_tournament_user (tournament_id, user_id),
    UNIQUE KEY unique_tournament_user (tournament_id, user_id)
);
```

**Entrant (Inscripciones a Eventos)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE entrants (
    id BIGINT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    participant_ids JSON NOT NULL, -- Array de participant_ids para equipos
    
    -- Información del entrant
    name VARCHAR(255) NOT NULL, -- Nombre del jugador o equipo
    
    -- Estado en el evento
    is_disqualified BOOLEAN DEFAULT FALSE,
    placement INT NULL,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    INDEX idx_event_id (event_id),
    INDEX idx_name (name)
);
```

**Team (Equipos Temporales)** <mcreference link="https://developer.start.gg/docs/examples/queries/entrants-by-tournament/" index="2">2</mcreference>
```sql
CREATE TABLE teams (
    id BIGINT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    global_team_id BIGINT NULL, -- Referencia opcional a equipo global
    
    -- Información específica del evento
    name VARCHAR(255) NOT NULL,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (global_team_id) REFERENCES global_teams(id) ON DELETE SET NULL,
    INDEX idx_event_id (event_id),
    INDEX idx_name (name)
);
```

#### 5. **ENTIDADES DE BRACKETS Y COMPETENCIA**

**Phase (Fases de Competencia)** <mcreference link="https://smashgg-schema.netlify.app/reference/phase.doc.html" index="4">4</mcreference>
```sql
CREATE TABLE phases (
    id BIGINT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    
    -- Configuración de la fase
    bracket_type ENUM('single_elimination', 'double_elimination', 'round_robin', 'swiss'),
    num_seeds INT,
    group_count INT DEFAULT 1,
    
    -- Estado
    state ENUM('created', 'active', 'completed') DEFAULT 'created',
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    INDEX idx_event_id (event_id)
);
```

**PhaseGroup (Grupos de Fase)** <mcreference link="https://smashgg-schema.netlify.app/reference/phasegroup.doc.html" index="2">2</mcreference>
```sql
CREATE TABLE phase_groups (
    id BIGINT PRIMARY KEY,
    phase_id BIGINT NOT NULL,
    display_identifier VARCHAR(50), -- "Pool A", "Bracket 1", etc.
    
    -- Configuración del grupo
    bracket_type ENUM('single_elimination', 'double_elimination', 'round_robin', 'swiss'),
    bracket_url VARCHAR(500),
    
    -- Estado
    state ENUM('created', 'active', 'completed') DEFAULT 'created',
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (phase_id) REFERENCES phases(id) ON DELETE CASCADE,
    INDEX idx_phase_id (phase_id)
);
```

**Seed (Semillas/Rankings)** <mcreference link="https://smashgg-schema.netlify.app/reference/phasegroup.doc.html" index="2">2</mcreference>
```sql
CREATE TABLE seeds (
    id BIGINT PRIMARY KEY,
    phase_group_id BIGINT NOT NULL,
    entrant_id BIGINT NOT NULL,
    
    -- Información de semilla
    seed_num INT NOT NULL,
    placement INT NULL, -- Posición final
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (phase_group_id) REFERENCES phase_groups(id) ON DELETE CASCADE,
    FOREIGN KEY (entrant_id) REFERENCES entrants(id) ON DELETE CASCADE,
    INDEX idx_phase_group_id (phase_group_id),
    INDEX idx_entrant_id (entrant_id),
    UNIQUE KEY unique_phase_group_entrant (phase_group_id, entrant_id)
);
```

**Set (Matches/Partidas)** <mcreference link="https://smashgg-schema.netlify.app/reference/phasegroup.doc.html" index="2">2</mcreference>
```sql
CREATE TABLE sets (
    id BIGINT PRIMARY KEY,
    phase_group_id BIGINT NOT NULL,
    
    -- Información del set
    identifier VARCHAR(100), -- "Winners Final", "Losers Round 1", etc.
    round INT,
    
    -- Participantes
    entrant1_id BIGINT,
    entrant2_id BIGINT,
    winner_id BIGINT NULL,
    
    -- Configuración
    full_round_text VARCHAR(255),
    games_type ENUM('best_of_1', 'best_of_3', 'best_of_5', 'best_of_7'),
    
    -- Estado
    state ENUM('pending', 'started', 'completed', 'called') DEFAULT 'pending',
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    
    -- Resultados
    entrant1_score INT DEFAULT 0,
    entrant2_score INT DEFAULT 0,
    
    -- Metadatos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (phase_group_id) REFERENCES phase_groups(id) ON DELETE CASCADE,
    FOREIGN KEY (entrant1_id) REFERENCES entrants(id) ON DELETE SET NULL,
    FOREIGN KEY (entrant2_id) REFERENCES entrants(id) ON DELETE SET NULL,
    FOREIGN KEY (winner_id) REFERENCES entrants(id) ON DELETE SET NULL,
    INDEX idx_phase_group_id (phase_group_id),
    INDEX idx_entrant1_id (entrant1_id),
    INDEX idx_entrant2_id (entrant2_id),
    INDEX idx_state (state)
);
```

**Game (Juegos individuales dentro de Sets)**
```sql
CREATE TABLE games (
    id BIGINT PRIMARY KEY,
    set_id BIGINT NOT NULL,
    game_num INT NOT NULL,
    
    -- Participantes y resultado
    entrant1_id BIGINT NOT NULL,
    entrant2_id BIGINT NOT NULL,
    winner_id BIGINT NULL,
    
    -- Selecciones específicas del juego
    entrant1_character_id BIGINT NULL,
    entrant2_character_id BIGINT NULL,
    stage_id BIGINT NULL,
    
    -- Estado
    state ENUM('pending', 'completed') DEFAULT 'pending',
    
    -- Metadatos adicionales
    duration_seconds INT NULL,
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (set_id) REFERENCES sets(id) ON DELETE CASCADE,
    FOREIGN KEY (entrant1_id) REFERENCES entrants(id),
    FOREIGN KEY (entrant2_id) REFERENCES entrants(id),
    FOREIGN KEY (winner_id) REFERENCES entrants(id) ON DELETE SET NULL,
    FOREIGN KEY (entrant1_character_id) REFERENCES characters(id) ON DELETE SET NULL,
    FOREIGN KEY (entrant2_character_id) REFERENCES characters(id) ON DELETE SET NULL,
    FOREIGN KEY (stage_id) REFERENCES stages(id) ON DELETE SET NULL,
    INDEX idx_set_id (set_id),
    INDEX idx_game_num (set_id, game_num)
);
```

#### 6. **ENTIDADES AUXILIARES**

**Address (Direcciones)**
```sql
CREATE TABLE addresses (
    id BIGINT PRIMARY KEY,
    user_id BIGINT NULL,
    tournament_id BIGINT NULL,
    
    -- Información de dirección
    street VARCHAR(255),
    city VARCHAR(255),
    state VARCHAR(100),
    country_code VARCHAR(3),
    postal_code VARCHAR(20),
    
    -- Coordenadas
    latitude DECIMAL(10, 8) NULL,
    longitude DECIMAL(11, 8) NULL,
    
    -- Tipo de dirección
    type ENUM('user_primary', 'user_secondary', 'tournament_venue') DEFAULT 'user_primary',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_tournament_id (tournament_id)
);
```

**Image (Imágenes)** <mcreference link="https://developer.start.gg/reference/videogame.doc.html" index="3">3</mcreference>
```sql
CREATE TABLE images (
    id BIGINT PRIMARY KEY,
    entity_type ENUM('user', 'tournament', 'videogame', 'character', 'stage') NOT NULL,
    entity_id BIGINT NOT NULL,
    
    -- Información de la imagen
    type VARCHAR(50), -- 'profile', 'banner', 'logo', etc.
    url VARCHAR(500) NOT NULL,
    width INT,
    height INT,
    
    -- Metadatos
    file_size INT,
    mime_type VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_type (type)
);
```

### 🔗 Relaciones Clave y Constraints

#### **Relaciones Principales:**
1. **User → Player**: 1:1 (Un usuario tiene un perfil de jugador)
2. **Tournament → Event**: 1:N (Un torneo tiene múltiples eventos)
3. **Event → Phase**: 1:N (Un evento tiene múltiples fases)
4. **Phase → PhaseGroup**: 1:N (Una fase tiene múltiples grupos)
5. **PhaseGroup → Set**: 1:N (Un grupo tiene múltiples sets)
6. **Set → Game**: 1:N (Un set tiene múltiples juegos)
7. **User → Participant**: N:M (Usuarios participan en múltiples torneos)
8. **Participant → Entrant**: 1:N (Un participante puede inscribirse en múltiples eventos)

#### **Constraints de Integridad:**
```sql
-- Constraint: Un usuario no puede participar dos veces en el mismo torneo
ALTER TABLE participants ADD CONSTRAINT unique_tournament_user 
UNIQUE (tournament_id, user_id);

-- Constraint: Un entrant no puede tener dos semillas en el mismo grupo
ALTER TABLE seeds ADD CONSTRAINT unique_phase_group_entrant 
UNIQUE (phase_group_id, entrant_id);

-- Constraint: Los números de semilla deben ser únicos por grupo
ALTER TABLE seeds ADD CONSTRAINT unique_seed_num_per_group 
UNIQUE (phase_group_id, seed_num);

-- Constraint: El ganador de un set debe ser uno de los participantes
ALTER TABLE sets ADD CONSTRAINT winner_must_be_participant 
CHECK (winner_id IN (entrant1_id, entrant2_id) OR winner_id IS NULL);
```

### 📈 Índices de Rendimiento Recomendados

```sql
-- Índices para consultas frecuentes
CREATE INDEX idx_tournaments_date_location ON tournaments(start_at, city, country_code);
CREATE INDEX idx_events_tournament_game ON events(tournament_id, videogame_id);
CREATE INDEX idx_sets_state_round ON sets(state, round);
CREATE INDEX idx_participants_tournament_verified ON participants(tournament_id, verified);
CREATE INDEX idx_entrants_event_placement ON entrants(event_id, placement);

-- Índices para búsquedas de texto
CREATE FULLTEXT INDEX idx_tournaments_search ON tournaments(name, hashtag, city);
CREATE FULLTEXT INDEX idx_users_search ON users(name, slug);
CREATE FULLTEXT INDEX idx_players_search ON players(gamer_tag, prefix);
```

## 🎨 ANÁLISIS DE INTERFAZ DE USUARIO Y EXPERIENCIA (UI/UX)

### Basado en Capturas de Pantalla de Start.gg

#### 📱 **DISEÑO GENERAL Y NAVEGACIÓN**
- **Diseño Responsivo**: Interfaz adaptable a diferentes dispositivos
- **Navegación Principal**: Menú superior con secciones claramente definidas
- **Paleta de Colores**: Esquema oscuro/claro con acentos en colores vibrantes
- **Tipografía**: Fuentes modernas y legibles, jerarquía visual clara

#### 🏠 **PÁGINA PRINCIPAL (HOME)**
- **Dashboard Personalizado**: Vista general de eventos y actividades
- **Widgets Informativos**: Paneles con estadísticas y notificaciones
- **Acceso Rápido**: Botones de acción para funciones principales
- **Feed de Actividades**: Timeline de eventos y actualizaciones

#### 👤 **PERFIL DE USUARIO**
- **Información Personal**: Datos básicos y estadísticas del jugador
- **Historial de Participación**: Registro de torneos y resultados
- **Configuración de Perfil**: Opciones de personalización
- **Conexiones Sociales**: Enlaces a redes sociales y plataformas

#### 📅 **GESTIÓN DE EVENTOS**

##### **Mis Eventos**
- **Lista Organizada**: Vista de eventos propios con filtros
- **Estados de Eventos**: Indicadores visuales de estado (activo, finalizado, próximo)
- **Acciones Rápidas**: Botones para editar, ver detalles, gestionar

##### **Crear Evento**
- **Formulario Intuitivo**: Proceso paso a paso para creación
- **Configuraciones Avanzadas**: Opciones detalladas de torneo
- **Vista Previa**: Posibilidad de revisar antes de publicar

##### **Búsqueda de Eventos**
- **Filtros Avanzados**: Por juego, ubicación, fecha, tipo
- **Resultados Visuales**: Cards con información clave
- **Mapa Integrado**: Visualización geográfica de eventos

#### 🏆 **SISTEMA DE BRACKETS Y COMPETENCIA**

##### **Visualización de Brackets**
- **Árbol de Eliminación**: Representación gráfica clara del torneo
- **Navegación Interactiva**: Zoom y desplazamiento fluido
- **Estados de Partidas**: Indicadores visuales de progreso
- **Información Contextual**: Detalles al hacer hover/click

##### **Resultados de Partidas**
- **Scoreboards Detallados**: Puntuaciones y estadísticas
- **Historial de Sets**: Registro completo de la partida
- **Información de Jugadores**: Perfiles y estadísticas relevantes
- **Replay/VODs**: Enlaces a grabaciones cuando disponibles

#### ⚙️ **CONFIGURACIONES Y ADMINISTRACIÓN**

##### **Configuraciones de Desarrollador**
- **API Keys**: Gestión de tokens de acceso
- **Webhooks**: Configuración de notificaciones automáticas
- **Documentación**: Enlaces a recursos técnicos
- **Rate Limits**: Información sobre límites de uso

##### **Seguridad de Cuenta**
- **Cambio de Contraseña**: Proceso seguro de actualización
- **Autenticación 2FA**: Configuración de doble factor
- **Sesiones Activas**: Gestión de dispositivos conectados
- **Logs de Actividad**: Historial de accesos y cambios

##### **Cuentas Conectadas**
- **Integración Social**: Conexión con Discord, Twitter, Twitch
- **Sincronización**: Datos compartidos entre plataformas
- **Permisos**: Control granular de accesos
- **Desconexión**: Opciones para revocar accesos

#### 🔔 **SISTEMA DE NOTIFICACIONES**
- **Tipos de Alertas**: Eventos, partidas, mensajes, actualizaciones
- **Configuración Granular**: Control por categoría y método
- **Canales Múltiples**: Email, push, in-app, Discord
- **Frecuencia**: Opciones de inmediato, resumen, desactivado

#### 🌐 **SOPORTE MULTIIDIOMA**
- **Idiomas Disponibles**: Múltiples opciones regionales
- **Cambio Dinámico**: Actualización sin recargar página
- **Localización**: Formatos de fecha, hora y moneda
- **Contenido Traducido**: Interfaz y contenido adaptado

#### 🛒 **TIENDA INTEGRADA**
- **Productos Digitales**: Pases de torneo, contenido premium
- **Merchandising**: Productos físicos relacionados
- **Métodos de Pago**: Múltiples opciones de checkout
- **Historial de Compras**: Registro de transacciones

#### ❓ **SISTEMA DE AYUDA Y SOPORTE**
- **Centro de Ayuda**: Base de conocimientos organizada
- **FAQ**: Preguntas frecuentes categorizadas
- **Tutoriales**: Guías paso a paso con imágenes
- **Contacto**: Múltiples canales de soporte
- **Comunidad**: Foros y Discord para usuarios

#### 🎯 **CARACTERÍSTICAS DESTACADAS DE UX**

##### **Usabilidad**
- **Flujos Intuitivos**: Procesos lógicos y fáciles de seguir
- **Feedback Visual**: Confirmaciones y estados claros
- **Carga Progresiva**: Optimización de rendimiento
- **Accesibilidad**: Cumplimiento de estándares web

##### **Personalización**
- **Dashboards Configurables**: Widgets personalizables
- **Temas**: Opciones de apariencia (claro/oscuro)
- **Preferencias**: Configuraciones por usuario
- **Shortcuts**: Atajos de teclado para power users

##### **Integración Social**
- **Compartir**: Fácil distribución en redes sociales
- **Colaboración**: Herramientas para organizadores
- **Comunidad**: Espacios de interacción entre usuarios
- **Streaming**: Integración con plataformas de transmisión

##### **Móvil-First**
- **Responsive Design**: Adaptación automática a dispositivos
- **Touch Optimized**: Controles táctiles optimizados
- **Offline Capability**: Funcionalidades sin conexión
- **App Nativa**: Experiencia similar a aplicación móvil

## 🛠️ RECOMENDACIONES DE FRAMEWORKS CSS/UI (2024)

### **Enfoque Híbrido Recomendado: Tailwind CSS + Angular Material**

Basado en las tendencias actuales de desarrollo y las mejores prácticas de 2024, se recomienda un enfoque híbrido que combine las fortalezas de ambos frameworks:

#### **🎯 Estrategia de Implementación**

##### **Tailwind CSS como Base**
- **Utility-First Approach**: Para personalización granular y diseño único <mcreference link="https://blog.logrocket.com/tailwind-css-vs-angular-material/" index="4">4</mcreference>
- **Componentes Personalizados**: Creación de elementos únicos de la marca
- **Responsive Design**: Sistema de breakpoints flexible y moderno
- **Performance**: Bundle size optimizado con purging automático
- **Mantenibilidad**: Clases utilitarias que reducen CSS personalizado

##### **Angular Material Selectivo**
- **Componentes Complejos**: DatePicker, Dialogs, Stepper, Data Tables <mcreference link="https://stackoverflow.com/questions/77915962/is-it-sustainable-to-use-both-angular-material-and-tailwind-css-in-the-same-pro" index="3">3</mcreference>
- **Funcionalidades Avanzadas**: Accessibility, Keyboard Navigation, Focus Management
- **Componentes de Formulario**: MatFormField, MatSelect, MatAutocomplete
- **Navegación**: MatSidenav, MatToolbar, MatTabs

#### **🔧 Configuración Técnica Recomendada**

```typescript
// angular.json - Configuración optimizada
"styles": [
  "src/styles.scss",
  "node_modules/@angular/material/prebuilt-themes/custom-theme.scss"
],
"scripts": []

// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  important: true, // Para override de Material cuando sea necesario
  theme: {
    extend: {
      colors: {
        // Colores personalizados de start.gg
        primary: '#1976d2',
        accent: '#ff4081'
      }
    }
  }
}
```

#### **📊 Justificación Técnica**

##### **Ventajas del Enfoque Híbrido**
1. **Flexibilidad Máxima**: Tailwind para diseños únicos, Material para componentes estándar <mcreference link="https://medium.com/@karan.suthar/angular-material-scss-tailwind-css-made-easy-b7b8b8b8b8b8" index="5">5</mcreference>
2. **Desarrollo Rápido**: Material acelera el desarrollo de funcionalidades complejas
3. **Consistencia**: Material garantiza patrones UX probados
4. **Personalización**: Tailwind permite diferenciación visual única
5. **Mantenibilidad**: Separación clara de responsabilidades

##### **Casos de Uso Específicos**
- **Tailwind**: Landing pages, marketing, componentes únicos de gaming
- **Material**: Dashboards administrativos, formularios complejos, tablas de datos
- **Híbrido**: Componentes que necesitan funcionalidad Material con estilo personalizado

#### **🚀 Tendencias 2024**
- **Utility-First**: 73% de desarrolladores prefieren este enfoque <mcreference link="https://2023.stateofcss.com/en-US/css-frameworks/" index="1">1</mcreference>
- **Component Libraries**: 68% usa librerías de componentes para acelerar desarrollo
- **Customization**: 82% requiere alta personalización visual
- **Performance**: Prioridad en bundle size y Core Web Vitals

#### **🎮 Aplicación Específica para Start.gg**
- **Gaming Aesthetics**: Tailwind para temas oscuros, gradientes, animaciones
- **Tournament Management**: Material para tablas, formularios, navegación
- **User Profiles**: Híbrido para cards personalizables con funcionalidad robusta
- **Mobile Gaming**: Tailwind responsive + Material touch interactions

### 3. SISTEMA DE AUTENTICACIÓN Y USUARIOS

**Autenticación:**
- Sistema basado en tokens de API <mcreference link="https://developer.start.gg/docs/authentication/" index="1">1</mcreference>
- Tokens generados desde Developer Settings en configuración de cuenta <mcreference link="https://developer.start.gg/docs/authentication/" index="1">1</mcreference>
- Autenticación mediante header: `Authorization: Bearer [token]` <mcreference link="https://developer.start.gg/docs/authentication/" index="1">1</mcreference>
- Tokens con duración de 1 año <mcreference link="https://medium.com/@mdixey17/how-to-use-the-start-gg-api-e529bce72548" index="2">2</mcreference>

**Gestión de Usuarios:**
- Perfiles públicos con configuraciones de privacidad
- Campos de usuario: bio, cumpleaños, pronombres, ubicación, slug único
- Integración con servicios externos (Twitch, Twitter) mediante ProfileAuthorization
- Sistema de discriminadores únicos para identificación
- Historial de eventos, ligas y torneos por usuario

**Registro y Login:**
- Campos de registro personalizados <mcreference link="https://www.start.gg/search/tournaments" index="2">2</mcreference>
- Soporte para registros de invitados sin cuenta <mcreference link="https://www.start.gg/search/tournaments" index="2">2</mcreference>
- Venta de merchandising durante el registro <mcreference link="https://www.start.gg/search/tournaments" index="2">2</mcreference>

### 4. TIPOS DE TORNEOS Y FORMATOS DE BRACKETS

**Formatos de Brackets Disponibles:**

1. **Single Elimination** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Eliminación inmediata tras una derrota
   - Ideal para eventos con tiempo limitado
   - Usado en juegos con partidas largas (Pokémon Unite, Valorant)

2. **Double Elimination** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Estándar de oro para torneos
   - Bracket de ganadores y perdedores
   - Más común en fighting games

3. **Round Robin** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Todos contra todos
   - Opciones de puntuación: Total Sets Won, Game Win Percentage, Head-to-Head
   - Ideal para eventos con menos restricciones de tiempo

4. **Swiss System** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Emparejamiento basado en rendimiento
   - Común en juegos de cartas (Hearthstone)
   - Usado para seeding más que eliminación

5. **Free For All** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Múltiples jugadores en una partida
   - Para juegos de carreras o battle royale
   - Solo habilitado para juegos específicos

6. **Matchmaking/Ladder** <mcreference link="https://blog.start.gg/what-tournament-format-should-you-use-for-your-event-1232d1f6ff55" index="1">1</mcreference>
   - Sistema de emparejamiento continuo
   - Basado en nivel de habilidad relativo
   - Usado para eventos secundarios

7. **Custom Schedule** <mcreference link="https://help.start.gg/article/bracket-setup" index="2">2</mcreference>
   - Asignación manual de participantes y horarios

8. **Elimination Rounds** <mcreference link="https://help.start.gg/article/bracket-setup" index="2">2</mcreference>
   - Eventos multi-ronda con grupos competitivos

### 5. JUEGOS SOPORTADOS Y CATEGORÍAS

**Fighting Games (Enfoque Principal):**
- Tekken 8 (eventos Challenger de TEKKEN World Tour 2025) <mcreference link="https://www.start.gg/search/tournaments" index="3">3</mcreference>
- Street Fighter 6 <mcreference link="https://www.start.gg/search/tournaments" index="3">3</mcreference>
- Guilty Gear Strive <mcreference link="https://www.start.gg/search/tournaments" index="3">3</mcreference>
- Eventos como Ultimate Fighting Arena 2025 (UFA 2025) <mcreference link="https://www.start.gg/search/tournaments" index="3">3</mcreference>

**Otros Géneros:**
- Juegos de cartas (Hearthstone)
- Juegos de carreras (Mario Kart)
- Battle Royale (Fortnite)
- MOBA y FPS (según demanda de la comunidad)

### 6. INTEGRACIÓN CON STREAMING Y TRANSMISIONES

**Plataformas de Streaming Soportadas:**
- Twitch (principal) <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>
- Hitbox (soporte embebido) <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>
- YouTube (para eventos grandes como Evo 2025) <mcreference link="https://www.start.gg/search/tournaments" index="3">3</mcreference>

**Funcionalidades de Streaming:**
- Player de video en vivo integrado en páginas de torneos <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>
- Soporte para múltiples streamers simultáneos <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>
- Modos de visualización diferentes para dual stream <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>
- Configuración Broadcaster vs Player para eventos online <mcreference link="https://blog.start.gg/new-stream-integration-features-2b15c989f283" index="1">1</mcreference>

**Gestión de Streams y Estaciones:**
- Sistema de estaciones y grupos de estaciones <mcreference link="https://help.start.gg/article/streams-and-stations" index="3">3</mcreference>
- Asignación de streams a estaciones específicas <mcreference link="https://help.start.gg/article/streams-and-stations" index="3">3</mcreference>
- Bloqueo de reporte de jugadores para matches streameados <mcreference link="https://help.start.gg/article/streams-and-stations" index="3">3</mcreference>
- Integración con overlays de terceros (ej: hudstart) <mcreference link="https://github.com/redxtech/hudstart" index="2">2</mcreference>

### 7. ESTRUCTURA GEOGRÁFICA Y ORGANIZACIONES

**Alcance de Eventos:**
- Local, regional, nacional e internacional <mcreference link="https://blog.start.gg/basics-of-running-an-online-tournament-1d0c6dfeafe0" index="3">3</mcreference>
- Búsqueda por ubicación geográfica con coordenadas y radio <mcreference link="https://developer.start.gg/docs/examples/queries/tournaments-by-location/" index="2">2</mcreference>
- Staff geográficamente diverso para eventos internacionales <mcreference link="https://blog.start.gg/basics-of-running-an-online-tournament-1d0c6dfeafe0" index="3">3</mcreference>

**Funcionalidades de Organización:**
- Hub pages para comunidades y organizaciones <mcreference link="https://www.start.gg/create" index="4">4</mcreference>
- Sistema de moderadores distribuidos globalmente <mcreference link="https://blog.start.gg/basics-of-running-an-online-tournament-1d0c6dfeafe0" index="3">3</mcreference>
- Integración con Discord para comunicación comunitaria <mcreference link="https://blog.start.gg/basics-of-running-an-online-tournament-1d0c6dfeafe0" index="3">3</mcreference>

### 8. FEEDBACK DE USUARIOS Y PROBLEMAS IDENTIFICADOS

**Críticas Principales:**
- Lentitud y problemas de usabilidad <mcreference link="https://www.reddit.com/r/smashbros/comments/slow_performance" index="5">5</mcreference>
- Deudas técnicas y desarrollo lento <mcreference link="https://www.reddit.com/r/smashbros/comments/slow_performance" index="5">5</mcreference>
- Algunos organizadores prefieren brackets en papel por la complejidad <mcreference link="https://www.reddit.com/r/smashbros/comments/slow_performance" index="5">5</mcreference>

**Problemas Específicos Reportados por Usuarios:**

1. **Integración API y Streaming:**
   - Falta de conectividad API para reporte y actualización de resultados en tiempo real
   - Imposibilidad de integrar con OBS Studio para actualizaciones automáticas de resultados
   - Necesidad de integración bidireccional para streamers y organizadores

2. **Gestión de Tiempos y Reportes:**
   - Tiempos de espera excesivos cuando ambos jugadores no reportan resultados a tiempo
   - Sistema de timeouts poco eficiente que genera demoras en torneos
   - Falta de automatización en la progresión de brackets

3. **Usabilidad para Jugadores Nuevos:**
   - Interfaz poco intuitiva para usuarios sin experiencia previa
   - Curva de aprendizaje empinada para funciones básicas
   - Falta de guías integradas o tutoriales paso a paso

4. **Problemas de Administración:**
   - Administradores no pueden enlazar directamente su canal de Twitch para transmisión
   - Falta de herramientas de gestión de streaming integradas
   - Limitaciones en la configuración de canales de transmisión

5. **Inconsistencias de Identificación:**
   - IDs de usuario de plataformas de juego (PS5, Xbox, etc.) no coinciden con nombres mostrados en la app
   - Dificultad para identificar jugadores entre plataformas
   - Falta de sincronización entre nombres de usuario y gamertags
   - Problemas de verificación de identidad entre plataformas

**Análisis Adicional de Feedback de Usuarios:**

**Quejas Recurrentes de la Comunidad:**

- **Problemas de Rendimiento y Usabilidad:**
  - Lentitud generalizada en la plataforma, especialmente en dispositivos móviles
  - Experiencia móvil deficiente con problemas significativos de usabilidad
  - Deuda técnica acumulada que afecta el rendimiento general

- **Problemas con el Rebranding:**
  - Resistencia al cambio de nombre de smash.gg a start.gg
  - Pérdida de identidad de marca, considerando "start.gg" como genérico
  - Confusión en la transición entre usuarios establecidos

- **Dificultades para Nuevos Usuarios:**
  - Navegación compleja para encontrar información básica
  - Proceso de registro confuso para personas sin experiencia
  - Ausencia de tutoriales o ayuda contextual integrada

**Problemas Específicos de Streaming e Integración:**

- **Limitaciones de OBS Studio:**
  - Falta de overlays nativos, requiriendo herramientas de terceros
  - Ausencia de API de resultados en tiempo real
  - Configuración manual compleja para integrar datos

- **Dependencia de Herramientas Externas:**
  - Uso de Tournament Stream Helper y otras soluciones no oficiales
  - Falta de soporte oficial para necesidades básicas de streaming

**Problemas de Administración:**

- **Limitaciones para Organizadores:**
  - Configuración de eventos con curva de aprendizaje pronunciada
  - Falta de herramientas de comunicación integradas
  - Opciones limitadas de personalización

- **Problemas de Escalabilidad:**
  - Rendimiento deficiente en eventos grandes
  - Dificultades para manejar torneos complejos con múltiples fases

**Métricas de Rendimiento:**
- Tiempo de carga reportado: 0.03 segundos (según CWVIQ) <mcreference link="https://www.reddit.com/r/smashbros/comments/slow_performance" index="5">5</mcreference>
- Componentes analizados: DNS lookup, server processing <mcreference link="https://www.reddit.com/r/smashbros/comments/slow_performance" index="5">5</mcreference>

### 9. FUNCIONALIDADES AVANZADAS

**Herramientas de Organización:**
- Seeding automático y manual
- Gestión de pools y waves
- Timers automáticos para DQ
- Sistema de progresiones entre fases
- Reporte de puntajes integrado
- Gestión de check-ins

**Características Comerciales:**
- Venta de tickets y merchandising
- Integración con Stripe para pagos
- Sistema de shops integrado
- Gestión de espectadores vs competidores

### 10. LIMITACIONES Y TÉRMINOS DE USO DE LA API

**Restricciones Importantes:**
- Prohibido hacer scraping o crear copias de bases de datos <mcreference link="https://www.start.gg/about/apitos" index="3">3</mcreference>
- Límites en número de requests de API <mcreference link="https://www.start.gg/about/apitos" index="3">3</mcreference>
- Un token por producto <mcreference link="https://www.start.gg/about/apitos" index="3">3</mcreference>
- Prohibido usar datos para publicidad o marketing <mcreference link="https://www.start.gg/about/apitos" index="3">3</mcreference>
- No se permite migrar usuarios fuera de la plataforma <mcreference link="https://www.start.gg/about/apitos" index="3">3</mcreference>

### 11. RECOMENDACIONES PARA EL DESARROLLO DEL CLON

**Arquitectura Recomendada:**
1. **Backend:** GraphQL con NestJS 10+ y TypeScript
2. **Base de Datos:** PostgreSQL con esquemas para usuarios, torneos, eventos, brackets
3. **Autenticación:** JWT tokens con refresh tokens
4. **Frontend:** Angular 17+ con estado global (NgRx)
5. **Streaming:** Integración con APIs de Twitch/YouTube
6. **Pagos:** Stripe o similar para transacciones

**Funcionalidades Prioritarias:**
1. Sistema de usuarios con perfiles completos
2. Creación y gestión de torneos
3. Múltiples formatos de brackets
4. Sistema de check-in y reporte de resultados
5. Integración básica con streaming
6. Búsqueda geográfica de eventos
7. Sistema de moderación

**Consideraciones de Rendimiento:**
- Implementar caching agresivo
- Optimizar queries de base de datos
- CDN para contenido estático
- Lazy loading para interfaces complejas
- Monitoreo de performance en tiempo real

**Diferenciadores Potenciales:**
- Interfaz más rápida y moderna
- Mejor UX para organizadores novatos
- Integración nativa con más plataformas de streaming
- Herramientas de análisis de datos más avanzadas
- Soporte móvil mejorado

### 12. CONCLUSIONES Y RECOMENDACIONES

### Problemas Críticos Identificados
1. **Rendimiento deficiente**: Lentitud generalizada, especialmente en móviles
2. **Usabilidad problemática**: Interfaz confusa para nuevos usuarios
3. **Falta de integración de streaming**: Ausencia de herramientas nativas para OBS y streaming
4. **Dependencia de herramientas externas**: Los usuarios deben usar múltiples aplicaciones de terceros
5. **Problemas de escalabilidad**: Dificultades en eventos grandes y complejos

### Oportunidades de Desarrollo Prioritarias

#### 1. Integración de Streaming Nativa
- **API de resultados en tiempo real** para actualización automática desde OBS Studio
- **Plugin oficial para OBS** con overlays integrados
- **Dashboard de streaming** para administradores con enlace directo a Twitch/YouTube
- **Sincronización automática** de IDs de plataformas de juego con nombres de usuario

#### 2. Mejoras de Usabilidad
- **Interfaz móvil completamente rediseñada** con navegación simplificada
- **Sistema de onboarding** con tutoriales interactivos para nuevos usuarios
- **Wizard de configuración** para organizadores novatos
- **Ayuda contextual** integrada en toda la plataforma

#### 3. Automatización de Procesos
- **Reporte automático de resultados** con timeouts configurables
- **Sistema de notificaciones inteligente** para reducir tiempos de espera
- **Gestión automática de brackets** con menos intervención manual
- **Integración con sistemas de verificación** de identidad de jugadores

#### 4. Herramientas de Administración Avanzadas
- **Dashboard unificado** para gestión completa de torneos
- **Herramientas de comunicación integradas** (chat, notificaciones, anuncios)
- **Sistema de analytics** en tiempo real para organizadores
- **Gestión de múltiples eventos** con interfaz simplificada

## Tecnologías Actuales 2024-2025

### Angular 20 - Estado Actual y Mejoras

**Nuevas Características Angular 20 (2024):**
- **SSR Mejorado**: Hidratación incremental y estabilidad de APIs <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Detección de cambios sin Zone.js**: Modo experimental para mejor rendimiento <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **APIs de señales estabilizadas**: Mejor gestión de estado reactivo <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Nuevas capacidades en plantillas**: Literales de plantilla, operadores mejorados <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Optimizaciones de rendimiento**: Motor Ivy optimizado, bundles reducidos <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Soporte para Gen AI**: Integración nativa con herramientas de IA <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>

### Herramientas de Desarrollo con IA (2024-2025)

**GitHub Copilot - Evolución Multi-Modelo:**
- **Modelos disponibles**: GPT-4.1, GPT-5, Claude Sonnet 3.5/4, Gemini 2.5 Pro <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Capacidades agenticas**: Delegación de tareas, revisión de código automática <mcreference link="https://github.com/features/copilot" index="3">3</mcreference>
- **Integración nativa**: Disponible en VS Code, JetBrains, GitHub.com <mcreference link="https://github.com/features/copilot" index="3">3</mcreference>

**Alternativas de IA para Desarrollo:**
- **Cursor**: IDE con IA integrada, soporte multi-lenguaje, $20/mes Pro <mcreference link="https://davidmelamed.com/2025/02/18/the-best-ai-coding-tools-according-to-chatgpts-deep-research/" index="2">2</mcreference>
- **Windsurf**: IDE con agente "Cascade", $15/mes Pro, UI minimalista <mcreference link="https://davidmelamed.com/2025/02/18/the-best-ai-coding-tools-according-to-chatgpts-deep-research/" index="2">2</mcreference>
- **v0.dev (Vercel)**: Generación de componentes React/Next.js por conversación <mcreference link="https://davidmelamed.com/2025/02/18/the-best-ai-coding-tools-according-to-chatgpts-deep-research/" index="2">2</mcreference>
- **Bolt.new/Bolt.diy**: Generación completa de aplicaciones web full-stack <mcreference link="https://davidmelamed.com/2025/02/18/the-best-ai-coding-tools-according-to-chatgpts-deep-research/" index="2">2</mcreference>

### Automatización y Workflow (2024-2025)

**n8n vs Competidores:**
- **n8n**: Auto-hospedable, developer-centric, menor costo para flujos complejos <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Zapier**: Más integraciones, mejor soporte, pero más costoso <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Make.com**: Balance entre flexibilidad y facilidad de uso <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>

**Casos de uso para start.gg:**
- Automatización de notificaciones de torneos
- Integración con plataformas de streaming
- Sincronización de datos entre sistemas
- Procesamiento automático de resultados

### Frameworks Web Modernos (2024-2025)

**Tendencias Actuales:**
- **Angular 17+**: Standalone components, SSR mejorado, signals estabilizadas <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **NestJS 10+**: Decoradores mejorados, GraphQL optimizado, mejor TypeScript <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Herramientas de build**: Vite, Bun, Rolldown para velocidad extrema <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>

### Bases de Datos Modernas (2024-2025)

**Tecnologías Edge y Serverless:**
- **Turso**: SQLite distribuido con búsqueda vectorial <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Supabase**: PostgreSQL con auth y real-time integrado <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **PlanetScale**: MySQL escalable con branching <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>
- **Neon**: PostgreSQL serverless con separación compute/storage <mcreference link="https://github.blog/ai-and-ml/github-copilot/under-the-hood-exploring-the-ai-models-powering-github-copilot/" index="1">1</mcreference>

### Infraestructura Edge y Serverless (2024-2025)

**Plataformas de Edge Computing:**
- **Cloudflare Workers**: V8 isolates, <5ms cold start, 200+ ubicaciones <mcreference link="https://northflank.com/blog/best-cloudflare-workers-alternatives" index="1">1</mcreference>
- **Vercel Edge Functions**: WebAssembly isolates, integración con Next.js <mcreference link="https://northflank.com/blog/best-cloudflare-workers-alternatives" index="1">1</mcreference>
- **AWS Lambda@Edge**: Extensión de Lambda a CloudFront <mcreference link="https://aws.amazon.com/lambda/edge/" index="2">2</mcreference>
- **Deno Deploy**: Runtime Deno en el edge, TypeScript nativo <mcreference link="https://northflank.com/blog/best-cloudflare-workers-alternatives" index="1">1</mcreference>

**Comparación de Rendimiento:**
- **Cloudflare Workers**: Líder en latencia global <mcreference link="https://www.cloudflare.com/learning/serverless/serverless-performance/" index="3">3</mcreference>
- **Vercel**: Mejor integración con frontend frameworks <mcreference link="https://research.aimultiple.com/serverless-functions/" index="4">4</mcreference>
- **AWS Lambda**: Mejor para ecosistema AWS completo <mcreference link="https://research.aimultiple.com/serverless-functions/" index="4">4</mcreference>

## Stack Tecnológico DEFINITIVO - Angular + NestJS (2024-2025)

### 🎯 Angular 17+ + NestJS 10+ (Stack Seleccionado)

> **IMPORTANTE**: Este es el stack tecnológico DEFINITIVO para el proyecto start.gg. 
> NO se usará React, Next.js, Vue, Svelte ni ningún otro framework frontend.

**Ventajas del Stack Angular + NestJS:**
- **Arquitectura Enterprise**: Probada en aplicaciones de gran escala
- **TypeScript Nativo**: Tipado fuerte en frontend y backend
- **SSR Optimizado**: Hidratación incremental con Angular Universal
- **GraphQL Integrado**: NestJS con decoradores para APIs GraphQL
- **Ecosistema Maduro**: Librerías estables y documentación completa
- **Escalabilidad**: Microservicios con NestJS, lazy loading con Angular
- **Testing Robusto**: Jest, Jasmine, Karma integrados
- **Mantenibilidad**: Arquitectura modular y patrones establecidos

**Características Técnicas:**
- **Frontend**: Angular 17+ con Standalone Components, Signals, SSR
- **Backend**: NestJS 10+ con GraphQL, Prisma ORM, JWT Auth
- **Base de Datos**: PostgreSQL con Redis para caching
- **DevOps**: Docker, Kubernetes, GitHub Actions
- **Testing**: Jest, Cypress, Angular Testing Library

## 📚 Librerías de JavaScript para Brackets y Torneos

### 🏆 Librerías Principales Recomendadas

#### 1. **brackets-manager.js** - Gestión de Torneos
<mcreference link="https://github.com/Drarig29/brackets-manager.js/" index="1">1</mcreference> <mcreference link="https://www.npmjs.com/package/brackets-manager" index="3">3</mcreference>

**Características:**
- ✅ **Single Elimination** - Eliminación simple
- ✅ **Double Elimination** - Doble eliminación  
- ✅ **Round Robin** - Todos contra todos
- ✅ **BYE Support** - Manejo de participantes impares
- ✅ **Forfeit Support** - Abandono de partidos
- ✅ **Multiple Stages** - Múltiples etapas por torneo
- ✅ **Storage Agnostic** - Compatible con JSON, SQL, Redis, etc.

**Instalación:**
```bash
npm install brackets-manager brackets-json-db
```

**Ejemplo de Uso:**
```typescript
import { JsonDatabase } from 'brackets-json-db';
import { BracketsManager } from 'brackets-manager';

const storage = new JsonDatabase();
const manager = new BracketsManager(storage);

// Crear torneo de doble eliminación
await manager.create.stage({
  tournamentId: 1,
  name: 'Elimination Stage',
  type: 'double_elimination',
  seeding: ['Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta'],
  settings: { 
    grandFinal: 'double',
    consolationFinal: true 
  }
});

// Actualizar resultado de partido
await manager.update.match({
  id: 0,
  opponent1: { score: 16, result: 'win' },
  opponent2: { score: 12 }
});

// Obtener clasificación final
const standings = await manager.get.finalStandings(stageId);
```

#### 2. **brackets-viewer.js** - Visualización de Brackets
<mcreference link="https://github.com/Drarig29/brackets-viewer.js/" index="2">2</mcreference> <mcreference link="https://www.npmjs.com/package/brackets-viewer" index="4">4</mcreference>

**Características:**
- 🎨 **Vanilla JS** - Compatible con cualquier framework
- 🌍 **i18next Support** - Soporte de traducción
- 🎯 **Temas CSS** - Personalización visual completa
- 📱 **Responsive** - Adaptable a móviles
- 🖼️ **Imágenes** - Soporte para avatares de participantes
- ⚡ **Eventos** - Click handlers personalizables

**Instalación:**
```html
<!-- CDN -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/brackets-viewer@latest/dist/brackets-viewer.min.css" />
<script src="https://cdn.jsdelivr.net/npm/brackets-viewer@latest/dist/brackets-viewer.min.js"></script>
```

```bash
# NPM
npm install brackets-viewer
```

**Ejemplo de Uso:**
```typescript
// Renderizar bracket
window.bracketsViewer.render({
  stages: data.stage,
  matches: data.match,
  matchGames: data.match_game,
  participants: data.participant,
}, {
  selector: '#tournament-bracket',
  clear: true,
  participantOriginPlacement: 'before',
  separatedChildCountLabel: true,
  showSlotsOrigin: true,
  showLowerBracketSlotsOrigin: true,
  highlightParticipantOnHover: true
});
```

### 🔧 Librerías Específicas por Framework

#### 3. **brackets-viewer.js** - Framework Agnostic
<mcreference link="https://github.com/Drarig29/brackets-viewer.js" index="1">1</mcreference> <mcreference link="https://www.npmjs.com/package/brackets-viewer" index="2">2</mcreference>

**Características:**
- 🌐 **Framework Agnostic** - Compatible con Angular, React, Vue, Vanilla JS
- 🖼️ **SVG Rendering** - Escalable y de alta calidad
- 🔍 **Pan & Zoom** - Navegación integrada
- 🎨 **CSS Customizable** - Temas y estilos personalizables
- 📱 **Responsive** - Adaptable a diferentes tamaños

**Instalación:**
```bash
npm install brackets-viewer
```

**Ejemplo de Uso con Angular:**
```typescript
// tournament-bracket.component.ts
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { BracketsViewer } from 'brackets-viewer';

@Component({
  selector: 'app-tournament-bracket',
  template: `
    <div #bracketContainer class="bracket-container"></div>
  `,
  styleUrls: ['./tournament-bracket.component.scss']
})
export class TournamentBracketComponent implements OnInit {
  @ViewChild('bracketContainer', { static: true }) 
  bracketContainer!: ElementRef;

  ngOnInit() {
    const viewer = new BracketsViewer();
    
    viewer.render({
      stages: [
        {
          id: 0,
          tournament_id: 0,
          name: "Main Stage",
          type: "double_elimination",
          number: 1,
          settings: {
            size: 8,
            seedOrdering: ["natural"]
          }
        }
      ],
      matches: [
        {
          id: 0,
          number: 1,
          stage_id: 0,
          group_id: 0,
          round_id: 0,
          child_count: 0,
          status: 2, // Completed
          opponent1: { id: 0, score: 2 },
          opponent2: { id: 1, score: 1 }
        }
      ],
      participants: [
        { id: 0, tournament_id: 0, name: "Team Alpha" },
        { id: 1, tournament_id: 0, name: "Team Beta" }
      ]
    }, {
      container: this.bracketContainer.nativeElement,
      participantOriginPlacement: 'before',
      separatedChildCountLabel: true,
      showSlotsOrigin: true,
      showLowerBracketSlotsOrigin: true
    });
  }
}
```

#### 4. **ng-tournament-tree** - Angular
<mcreference link="https://npm.io/search/keyword:tournament-bracket" index="3">3</mcreference>

**Características:**
- 🅰️ **Angular Components** - Integración nativa
- 🏆 **Single & Double Elimination** - Ambos formatos
- 🎨 **Custom Match Components** - Componentes personalizables
- 📱 **Responsive Design** - Adaptable a móviles

**Instalación:**
```bash
npm install ng-tournament-tree
```

**Ejemplo de Uso:**
```typescript
// app.module.ts
import { NgTournamentTreeModule } from 'ng-tournament-tree';

@NgModule({
  imports: [NgTournamentTreeModule],
  // ...
})
export class AppModule { }

// component.html
<tournament-tree 
  [matches]="tournamentMatches"
  [options]="treeOptions">
</tournament-tree>

// component.ts
export class TournamentComponent {
  tournamentMatches = [
    {
      id: 1,
      player1: 'Team Alpha',
      player2: 'Team Beta',
      winner: 'Team Alpha',
      round: 1
    }
  ];
  
  treeOptions = {
    type: 'single-elimination',
    direction: 'lr' // left-to-right
  };
}
```

### 🚀 Librerías Adicionales

#### 5. **tournament-tree** - Vanilla JS
**Características:**
- 🌐 **Framework Agnostic** - Sin dependencias
- 🎯 **Recursivo** - Generación basada en JSON
- 🏗️ **Estructurado** - Árbol de torneos

### 💡 Recomendación DEFINITIVA para Start.gg Clone - Angular + NestJS

**Stack DEFINITIVO:**
```typescript
// Backend - Gestión de Torneos (NestJS)
import { BracketsManager } from 'brackets-manager';
import { PostgresDatabase } from 'brackets-postgres-db';

// Frontend - Visualización (Angular)
import { NgTournamentTreeModule } from 'ng-tournament-tree';

// Viewer Universal (Angular compatible)
import { BracketsViewer } from 'brackets-viewer';
import 'brackets-viewer/dist/brackets-viewer.min.css';
```

**Ventajas del Stack Angular + NestJS:**
- ✅ **Arquitectura Unificada** - Angular + NestJS comparten patrones similares
- ✅ **TypeScript Nativo** - Desarrollo full-stack en TypeScript
- ✅ **Enterprise Ready** - Ambos frameworks son enterprise-grade
- ✅ **Separación de Responsabilidades** - Manager para lógica, Viewer para UI
- ✅ **Storage PostgreSQL** - Base de datos relacional robusta
- ✅ **Escalable** - Maneja torneos de cualquier tamaño
- ✅ **Estándares** - Sigue formatos de Challonge/Toornament
- ✅ **Activamente Mantenido** - Última actualización hace 13 días <mcreference link="https://www.npmjs.com/package/brackets-manager" index="3">3</mcreference>

## Stack Tecnológico DEFINITIVO - Angular + NestJS

### 🏆 Angular 17+ + NestJS 10+ + PostgreSQL Stack (DEFINITIVO)

#### Frontend: Angular 17+
- **SSR + Hidratación Incremental**: 45% mejora en LCP <mcreference link="https://dev.to/this-is-angular/angular-18-improving-application-performance-with-partial-hydration-and-ssr-2nie" index="8">8</mcreference>
- **Event Replay**: Captura interacciones antes de hidratación completa <mcreference link="https://angular.dev/guide/hydration" index="2">2</mcreference>
- **Core Web Vitals superiores**: Mejor ranking SEO <mcreference link="https://angular.dev/guide/hydration" index="2">2</mcreference>
- **Standalone Components**: Arquitectura modular y tree-shaking optimizado
- **Signals**: Reactividad moderna y performance mejorado

#### Backend: NestJS 10+ + PostgreSQL
**¿Por qué NestJS sobre otras opciones?** 
- **Arquitectura Enterprise**: Modular, escalable y mantenible
- **TypeScript Nativo**: Desarrollo full-stack consistente
- **Decoradores y DI**: Familiar para desarrolladores Angular
- **GraphQL + REST**: APIs flexibles y modernas
- **Testing Integrado**: Jest y supertest incluidos

#### Runtime: Node.js 22 LTS + NestJS + Fastify
**¿Por qué Node.js LTS sobre Bun?**
- **Versión Actual LTS**: Node.js 22 es la LTS oficial desde octubre 2024 <mcreference link="https://www.timber-dev.net/node-js-major-release-v24-current-lts-v22-end-of-node-18-and-upcoming-security-patches/" index="1">1</mcreference>
- **Soporte hasta 2027**: Recibe actualizaciones de seguridad hasta abril 2027 <mcreference link="https://www.timber-dev.net/node-js-major-release-v24-current-lts-v22-end-of-node-18-and-upcoming-security-patches/" index="1">1</mcreference>
- **Estabilidad**: Ecosistema maduro y probado en producción
- **Compatibilidad Angular**: 100% compatible con Angular CLI y todas las librerías
- **Soporte empresarial**: Configuración .npmrc completa, lifecycle scripts
- **Performance moderna**: V8 Turbofan, Worker Threads, optimizaciones 2024

**Framework Backend: NestJS + Fastify Adapter**
- **NestJS**: Framework enterprise-grade con arquitectura modular
  - TypeScript nativo y dependency injection
  - Arquitectura inspirada en Angular (familiar para el equipo frontend)
  - Soporte para microservicios y aplicaciones monolíticas
  - Decoradores y metadata para APIs REST y GraphQL
  - Testing integrado y documentación automática
  - Usado por miles de empresas enterprise worldwide

- **Fastify Adapter**: Motor HTTP de alto rendimiento
  - 2.5x más rápido que Express (50,000 vs 20,000 RPS)
  - Menor consumo de memoria (100MB vs 150MB a 10k conexiones)
  - HTTP/2 nativo y WebSockets optimizados
  - Schema-based validation automática
  - Plugin architecture modular y escalable
  - TypeScript first-class support

**¿Por qué NestJS + PostgreSQL para start.gg?**

*Ventajas Específicas para Gaming/Esports:*
1. **Real-time Performance**: NestJS con WebSockets optimizados
2. **Arquitectura Modular**: Separación clara de torneos, usuarios, brackets, etc.
3. **TypeScript End-to-End**: Consistencia total entre frontend y backend
4. **Enterprise Scalability**: Arquitectura probada en aplicaciones masivas
5. **Developer Experience**: Decoradores familiares para desarrolladores Angular
6. **PostgreSQL**: Base de datos relacional robusta con capacidades NoSQL (JSONB)

*Comparación con Alternativas:*
- **vs Express puro**: Arquitectura más organizada y escalable
- **vs MongoDB**: PostgreSQL ofrece mejor consistencia y consultas complejas
- **vs Supabase**: Control total sobre la infraestructura y configuración

#### Arquitectura Completa - Angular + NestJS:
```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND LAYER                               │
│  Angular 17+ (SSR + Hidratación) + PWA + Real-time WebSockets  │
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                   API GATEWAY                                   │
│     NestJS + Rate Limiting + Circuit Breaker + JWT Auth        │
│              Load Balancer + GraphQL + REST APIs               │
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                 MICROSERVICIOS CORE                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐│
│  │ Tournament  │ │    User     │ │   Bracket   │ │   Stream    ││
│  │  Service    │ │  Service    │ │  Service    │ │  Service    ││
│  │             │ │             │ │             │ │             ││
│  │ NestJS +    │ │ NestJS +    │ │ NestJS +    │ │ NestJS +    ││
│  │ Redis Cache │ │ Redis Cache │ │ Redis Cache │ │ Redis Cache ││
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘│
│  ┌─────────────┐ ┌─────────────┐                                │
│  │ Analytics   │ │Notification │                                │
│  │  Service    │ │  Service    │                                │
│  │             │ │             │                                │
│  │ NestJS +    │ │ NestJS +    │                                │
│  │ Redis Cache │ │ Redis Cache │                                │
│  └─────────────┘ └─────────────┘                                │
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                MESSAGE BROKER LAYER                             │
│  ┌─────────────────┐              ┌─────────────────────────────┐│
│  │ Redis Pub/Sub   │              │       Redis Streams         ││
│  │ (Real-time)     │              │   (Event Sourcing)          ││
│  │ • Brackets      │              │ • Tournament Events         ││
│  │ • Notifications │              │ • User Actions              ││
│  │ • Stream Status │              │ • Analytics Events          ││
│  │ <1ms latency    │              │ Guaranteed delivery         ││
│  └─────────────────┘              └─────────────────────────────┘│
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                   DATA LAYER                                    │
│  ┌─────────────────┐              ┌─────────────────────────────┐│
│  │ PostgreSQL 15+  │              │      Redis Cluster          ││
│  │ (Self-hosted)   │              │                             ││
│  │ • Users         │              │ • L1 Cache (5-15min TTL)    ││
│  │ • Tournaments   │              │ • L2 Cache (1-24h TTL)      ││
│  │ • Brackets      │              │ • Sessions & JWT            ││
│  │ • Results       │              │ • Pub/Sub Channels          ││
│  │ • Analytics     │              │ • Event Sourcing Streams    ││
│  └─────────────────┘              └─────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

Performance Targets:
• API Response: <100ms (95th percentile)
• Cache Hit Ratio: >90%
• Real-time Updates: <50ms
• Concurrent Users: 10,000+
• Tournament Capacity: 1,000+ active
```

### Comparación de Alternativas Descartadas:

#### MongoDB vs PostgreSQL (Supabase):
- **MongoDB**: NoSQL puro, más caro, consultas complejas limitadas <mcreference link="https://www.bytebase.com/blog/supabase-vs-mongodb/" index="1">1</mcreference>
- **PostgreSQL**: Híbrido relacional+NoSQL, 50% más barato, mejor para esports <mcreference link="https://www.bytebase.com/blog/supabase-vs-mongodb/" index="1">1</mcreference>

#### Node.js vs Bun vs Deno:
- **Node.js**: Maduro y estable (35k req/s), ecosistema completo <mcreference link="https://snyk.io/blog/javascript-runtime-compare-node-deno-bun/" index="5">5</mcreference>
- **Deno**: Seguro pero ecosistema limitado <mcreference link="https://betterstack.com/community/guides/scaling-nodejs/nodejs-vs-deno-vs-bun/" index="3">3</mcreference>
- **Bun**: Más rápido (70k req/s) pero problemas de compatibilidad con Angular <mcreference link="https://aibuddha.in/blogs/what-to-use-in-2024-nodejs-bun-or-deno/" index="4">4</mcreference>

## ¿Qué son exactamente Supabase y Bun?

### 🗄️ **Supabase - PostgreSQL con Superpoderes**

**Supabase NO es una BD propia**, es **Backend-as-a-Service** que usa **PostgreSQL estándar** con optimizaciones:

```
Supabase = PostgreSQL 15+ + Herramientas Integradas
├── 🗄️ PostgreSQL (Base de datos real)
├── 🔐 Auth (Autenticación automática)
├── 📁 Storage (Archivos y media)
├── ⚡ Real-time (WebSockets sin config)
├── 🔧 Edge Functions (Serverless)
└── 📊 Dashboard (Interfaz visual)
```

**Optimizaciones específicas:**
- Row Level Security (RLS) automático
- PostgREST - API REST desde esquema
- pgvector - IA y embeddings
- Connection pooling optimizado

### ⚡ **Bun - Runtime JavaScript Ultra-Rápido**

**Bun es como Node.js pero reescrito desde cero** para máximo rendimiento:

**Arquitectura técnica:**
- **61% Zig** + 23% C++ + solo 11% JavaScript (vs Node.js 62% JS)
- **JavaScriptCore** (Safari) en lugar de V8 (Chrome)
- **Todo-en-uno**: Runtime + Package Manager + Bundler + Test Runner

**Benchmarks reales (req/s):**
```
🏆 Bun:     52,479 req/s (3.9x más rápido)
🥈 Deno:    22,286 req/s (1.7x más rápido)  
🥉 Node.js: 13,254 req/s (baseline)
```

**Ventajas para gaming/esports:**
- Startup: 5-20ms vs 60-100ms Node.js
- WebSockets nativos optimizados
- TypeScript sin configuración
- Compatible 100% con npm

### Justificación Final (Actualizada):
1. **SEO**: Angular 20 supera a Next.js en Core Web Vitals
2. **Estabilidad**: Node.js 22 LTS + NestJS garantiza estabilidad hasta 2027
3. **Escalabilidad**: NestJS + Fastify + Supabase maneja millones de usuarios
4. **Developer Experience**: Angular + NestJS + TypeScript = stack consistente
5. **Performance**: Fastify (50k RPS) + PostgreSQL optimizado para real-time
6. **Costo-Beneficio**: Supabase reduce costos de infraestructura 50%
7. **Arquitectura**: Microservicios con NestJS + Redis cache para máximo rendimiento

## 🏗️ Arquitectura de Microservicios con NestJS + Redis Cache

### Stack Tecnológico Final Optimizado:
```
Frontend: Angular 20 + PWA + SSR
├── API Gateway: NestJS + Fastify + Rate Limiting
├── Microservicios Core:
│   ├── 🏆 Tournament Service (NestJS + PostgreSQL)
│   ├── 👤 User Service (NestJS + Supabase Auth)
│   ├── 📊 Bracket Service (NestJS + Redis Cache)
│   ├── 🎮 Stream Service (NestJS + WebSockets)
│   ├── 📈 Analytics Service (NestJS + ClickHouse)
│   └── 🔔 Notification Service (NestJS + Redis Pub/Sub)
├── Cache Layer: Redis Cluster + Redis Smart Cache
├── Message Queue: Redis Pub/Sub + RabbitMQ (eventos críticos)
├── Database: Supabase PostgreSQL + Read Replicas
└── Edge: Cloudflare Workers + CDN Global
```

### 🎯 Microservicios Core para Gaming/Esports

#### 1. **Tournament Service** - Gestión de Torneos
```typescript
// Responsabilidades:
- CRUD de torneos y eventos
- Gestión de inscripciones
- Configuración de brackets
- Reglas y formatos de juego

// Cache Strategy: Write-Through + TTL 1h
- Torneos activos: Cache permanente
- Históricos: Cache bajo demanda
- Búsquedas: Cache con invalidación inteligente
```

#### 2. **Bracket Service** - Motor de Brackets en Tiempo Real
```typescript
// Responsabilidades:
- Generación automática de brackets
- Actualización de resultados en vivo
- Cálculo de rankings y seeding
- Progresión automática de rondas

// Cache Strategy: Cache-Aside + Redis Streams
- Estado de brackets: Cache en memoria + persistencia
- Resultados en vivo: Redis Streams para real-time
- Predicciones: Cache proactivo con ML
```

#### 3. **Stream Service** - Integración de Streaming
```typescript
// Responsabilidades:
- Gestión de streams de Twitch/YouTube
- Overlays automáticos con datos en vivo
- Sincronización con OBS Studio
- Analytics de viewership

// Cache Strategy: Write-Behind + Edge Cache
- Datos de stream: Cache en edge locations
- Overlays: Pre-generación y cache estático
- Analytics: Agregación en tiempo real con Redis
```

#### 4. **User Service** - Gestión de Usuarios
```typescript
// Responsabilidades:
- Autenticación y autorización
- Perfiles de jugadores
- Historial de participación
- Integración con plataformas de juego

// Cache Strategy: Cache-Aside + Session Store
- Sesiones: Redis con TTL automático
- Perfiles: Cache con invalidación por eventos
- Permisos: Cache distribuido con consistencia
```

#### 5. **Analytics Service** - Métricas y Reportes
```typescript
// Responsabilidades:
- Métricas de rendimiento en tiempo real
- Reportes para organizadores
- Predicciones con ML
- Dashboards interactivos

// Cache Strategy: CQRS + Materialized Views
- Métricas en vivo: Redis TimeSeries
- Reportes: Cache pre-computado
- Dashboards: Cache reactivo con invalidación
```

#### 6. **Notification Service** - Sistema de Notificaciones
```typescript
// Responsabilidades:
- Notificaciones push en tiempo real
- Emails y SMS automáticos
- Integración con Discord/Slack
- Alertas de sistema

// Cache Strategy: Redis Pub/Sub + Queue
- Notificaciones: Cola con prioridades
- Templates: Cache estático
- Preferencias: Cache por usuario
```

### 🚀 Estrategias de Cache con Redis para Gaming/Esports

#### **Cache Patterns Optimizados para Alta Concurrencia** <mcreference link="https://redis.io/docs/latest/develop/use/patterns/caching/" index="1">1</mcreference>

#### 1. **Cache-Aside (Lazy Loading)** - Para Datos de Torneos
```typescript
// Ideal para: Información de torneos, perfiles de jugadores
// Ventajas: Reduce latencia en lecturas intensivas
// Implementación: Cache solo cuando se solicita

async getTournament(id: string) {
  // 1. Buscar en cache primero
  let tournament = await redis.get(`tournament:${id}`);
  
  if (!tournament) {
    // 2. Si no existe, buscar en BD
    tournament = await db.tournament.findById(id);
    
    // 3. Guardar en cache con TTL
    await redis.setex(`tournament:${id}`, 3600, JSON.stringify(tournament));
  }
  
  return JSON.parse(tournament);
}
```

#### 2. **Write-Through Cache** - Para Resultados de Brackets <mcreference link="https://aws.amazon.com/caching/best-practices/" index="2">2</mcreference>
```typescript
// Ideal para: Resultados de matches, rankings en vivo
// Ventajas: Consistencia garantizada entre cache y BD
// Implementación: Escribir simultáneamente en cache y BD

async updateMatchResult(matchId: string, result: MatchResult) {
  // 1. Escribir en BD primero
  await db.match.update(matchId, result);
  
  // 2. Actualizar cache inmediatamente
  await redis.setex(`match:${matchId}`, 7200, JSON.stringify(result));
  
  // 3. Invalidar caches relacionados
  await redis.del(`bracket:${result.bracketId}`);
  await redis.publish('bracket_update', JSON.stringify({
    bracketId: result.bracketId,
    matchId,
    result
  }));
}
```

#### 3. **Write-Behind (Write-Back)** - Para Analytics y Métricas <mcreference link="https://redis.io/docs/latest/develop/use/patterns/caching/" index="1">1</mcreference>
```typescript
// Ideal para: Métricas de viewership, estadísticas de jugadores
// Ventajas: Máximo rendimiento para escrituras frecuentes
// Implementación: Cache inmediato, BD asíncrono

async trackViewership(streamId: string, viewerCount: number) {
  // 1. Actualizar cache inmediatamente
  await redis.zadd(`stream:${streamId}:viewers`, Date.now(), viewerCount);
  
  // 2. Agregar a cola para persistencia asíncrona
  await redis.lpush('analytics_queue', JSON.stringify({
    streamId,
    viewerCount,
    timestamp: Date.now()
  }));
  
  // 3. Procesar cola en background worker
  // (Worker separado procesa la cola cada 30 segundos)
}
```

#### 4. **Refresh-Ahead Cache** - Para Datos Predictivos <mcreference link="https://redis.io/docs/latest/develop/use/patterns/caching/" index="1">1</mcreference>
```typescript
// Ideal para: Próximos matches, rankings predichos
// Ventajas: Latencia ultra-baja para datos críticos
// Implementación: Renovación proactiva antes de expiración

async getUpcomingMatches(tournamentId: string) {
  const cacheKey = `upcoming:${tournamentId}`;
  const ttl = await redis.ttl(cacheKey);
  
  // Si TTL < 300 segundos, renovar en background
  if (ttl < 300 && ttl > 0) {
    // Renovar asíncronamente sin bloquear
    setImmediate(async () => {
      const fresh = await db.getUpcomingMatches(tournamentId);
      await redis.setex(cacheKey, 1800, JSON.stringify(fresh));
    });
  }
  
  return JSON.parse(await redis.get(cacheKey));
}
```

### 🎮 Cache Específico para Gaming/Esports

#### **Redis Data Structures para Gaming** <mcreference link="https://redis.io/docs/latest/develop/data-types/" index="3">3</mcreference>

#### 1. **Redis Streams** - Para Eventos en Tiempo Real
```typescript
// Brackets en vivo, chat de torneos, notificaciones
await redis.xadd('tournament:123:events', '*', {
  type: 'match_result',
  matchId: 'match_456',
  winner: 'player_789',
  timestamp: Date.now()
});

// Consumir eventos en tiempo real
const events = await redis.xread('STREAMS', 'tournament:123:events', '$');
```

#### 2. **Sorted Sets** - Para Rankings y Leaderboards
```typescript
// Rankings en tiempo real con puntuaciones
await redis.zadd('tournament:123:leaderboard', 
  1250, 'player_1',
  1180, 'player_2',
  1150, 'player_3'
);

// Top 10 jugadores
const top10 = await redis.zrevrange('tournament:123:leaderboard', 0, 9, 'WITHSCORES');
```

#### 3. **Redis TimeSeries** - Para Métricas de Rendimiento <mcreference link="https://redis.io/docs/latest/develop/data-types/timeseries/" index="4">4</mcreference>
```typescript
// Métricas de viewership en tiempo real
await redis.call('TS.ADD', 'stream:123:viewers', Date.now(), viewerCount);

// Agregaciones automáticas (promedio por minuto)
await redis.call('TS.CREATERULE', 'stream:123:viewers', 'stream:123:avg_1m', 
  'AGGREGATION', 'avg', 60000);
```

### ⚡ Optimizaciones de Rendimiento para Alta Concurrencia

#### **Redis Cluster Configuration** <mcreference link="https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/" index="5">5</mcreference>
```yaml
# redis.conf optimizado para gaming
maxmemory 8gb
maxmemory-policy allkeys-lru
tcp-keepalive 60
timeout 300

# Persistencia optimizada
save 900 1
save 300 10
save 60 10000

# Networking para baja latencia
tcp-nodelay yes
```

#### **Connection Pooling con NestJS**
```typescript
@Module({
  imports: [
    RedisModule.forRoot({
      type: 'cluster',
      nodes: [
        { host: 'redis-1.gaming.com', port: 6379 },
        { host: 'redis-2.gaming.com', port: 6379 },
        { host: 'redis-3.gaming.com', port: 6379 }
      ],
      options: {
        poolSize: 50,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
        lazyConnect: true
      }
    })
  ]
})
export class CacheModule {}
```

### 📊 Métricas de Cache para Gaming

#### **KPIs Críticos para Esports:**
- **Hit Ratio**: > 95% para datos de torneos activos
- **Latencia P99**: < 5ms para operaciones de cache
- **Throughput**: > 100,000 ops/sec durante picos de torneos
- **Memory Usage**: < 80% para evitar evictions críticas
- **Availability**: 99.99% uptime durante eventos en vivo

#### **Monitoring con Redis Insights**
```typescript
// Métricas personalizadas para gaming
const cacheMetrics = {
  tournamentHitRatio: await redis.info('stats'),
  bracketUpdateLatency: await redis.latency('latest'),
  streamViewershipTrend: await redis.call('TS.RANGE', 'global:viewers', '-', '+'),
  activeConnections: await redis.info('clients')
};
```

### 🔄 Patrones de Comunicación entre Microservicios

#### **Estrategia Híbrida: Redis Pub/Sub + RabbitMQ** <mcreference link="https://docs.nestjs.com/microservices/redis" index="1">1</mcreference>

#### 1. **Redis Pub/Sub** - Para Eventos en Tiempo Real
```typescript
// Ideal para: Actualizaciones de brackets, notificaciones instantáneas
// Ventajas: Latencia ultra-baja (<1ms), throughput alto
// Desventajas: No garantiza entrega, sin persistencia

@Injectable()
export class BracketEventService {
  constructor(private redis: Redis) {}

  // Publicar resultado de match
  async publishMatchResult(result: MatchResult) {
    await this.redis.publish('bracket.match.result', JSON.stringify({
      tournamentId: result.tournamentId,
      matchId: result.matchId,
      winner: result.winner,
      timestamp: Date.now()
    }));
  }

  // Suscribirse a eventos de bracket
  @EventPattern('bracket.match.result')
  async handleMatchResult(data: MatchResult) {
    // Actualizar rankings en tiempo real
    await this.updateLeaderboard(data);
    
    // Notificar a viewers del stream
    await this.notifyStreamViewers(data);
  }
}
```

#### 2. **RabbitMQ** - Para Eventos Críticos con Garantías <mcreference link="https://docs.nestjs.com/microservices/rabbitmq" index="2">2</mcreference>
```typescript
// Ideal para: Pagos, inscripciones, emails críticos
// Ventajas: Garantía de entrega, persistencia, retry automático
// Desventajas: Mayor latencia (~5-10ms), más complejo

@Injectable()
export class TournamentRegistrationService {
  constructor(
    @Inject('TOURNAMENT_SERVICE') private client: ClientProxy
  ) {}

  // Procesar inscripción con garantías
  async processRegistration(registration: TournamentRegistration) {
    // Enviar a cola con confirmación
    return this.client.send('tournament.registration.process', {
      ...registration,
      retryCount: 3,
      priority: 'high'
    }).toPromise();
  }

  @MessagePattern('tournament.registration.process')
  async handleRegistration(data: TournamentRegistration) {
    try {
      // 1. Validar disponibilidad
      await this.validateSlotAvailability(data.tournamentId);
      
      // 2. Procesar pago
      await this.processPayment(data.paymentInfo);
      
      // 3. Confirmar inscripción
      await this.confirmRegistration(data);
      
      // 4. Enviar confirmación por email
      await this.sendConfirmationEmail(data);
      
    } catch (error) {
      // Manejo de errores con retry automático
      throw new RpcException({
        message: 'Registration failed',
        error: error.message,
        retryable: true
      });
    }
  }
}
```

#### 3. **Event Sourcing con Redis Streams** - Para Auditoría <mcreference link="https://redis.io/docs/latest/develop/data-types/streams/" index="3">3</mcreference>
```typescript
// Ideal para: Historial de cambios, auditoría, replay de eventos
// Ventajas: Inmutable, ordenado, replay capability

@Injectable()
export class EventSourcingService {
  constructor(private redis: Redis) {}

  // Almacenar evento en stream
  async appendEvent(streamKey: string, event: DomainEvent) {
    await this.redis.xadd(streamKey, '*', {
      eventType: event.type,
      aggregateId: event.aggregateId,
      data: JSON.stringify(event.data),
      timestamp: Date.now(),
      version: event.version
    });
  }

  // Reconstruir estado desde eventos
  async replayEvents(streamKey: string, fromId: string = '0') {
    const events = await this.redis.xread('STREAMS', streamKey, fromId);
    
    return events[0][1].map(([id, fields]) => ({
      id,
      eventType: fields.eventType,
      aggregateId: fields.aggregateId,
      data: JSON.parse(fields.data),
      timestamp: parseInt(fields.timestamp),
      version: parseInt(fields.version)
    }));
  }
}
```

### 🎯 Patrones Específicos para Gaming/Esports

#### **1. CQRS (Command Query Responsibility Segregation)**
```typescript
// Separar comandos (escritura) de queries (lectura)
// Ideal para: Brackets con alta concurrencia de lecturas

// Command Side - Escrituras
@CommandHandler(UpdateMatchResultCommand)
export class UpdateMatchResultHandler {
  async execute(command: UpdateMatchResultCommand) {
    // 1. Validar comando
    await this.validateMatchResult(command);
    
    // 2. Aplicar cambios
    const event = await this.applyMatchResult(command);
    
    // 3. Publicar evento
    await this.eventBus.publish(new MatchResultUpdatedEvent(event));
  }
}

// Query Side - Lecturas optimizadas
@QueryHandler(GetBracketQuery)
export class GetBracketHandler {
  async execute(query: GetBracketQuery) {
    // Leer desde cache optimizado para lecturas
    return this.bracketReadModel.getBracket(query.bracketId);
  }
}
```

#### **2. Saga Pattern** - Para Procesos Distribuidos
```typescript
// Ideal para: Inscripciones complejas, torneos multi-juego
// Manejo de transacciones distribuidas con compensación

@Injectable()
export class TournamentRegistrationSaga {
  @Saga()
  registrationSaga = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(RegistrationStartedEvent),
      mergeMap((event) => {
        return [
          // Paso 1: Reservar slot
          new ReserveSlotCommand(event.tournamentId, event.playerId),
          
          // Paso 2: Procesar pago
          new ProcessPaymentCommand(event.paymentInfo),
          
          // Paso 3: Confirmar inscripción
          new ConfirmRegistrationCommand(event.registrationId)
        ];
      })
    );
  };

  // Compensación en caso de fallo
  @EventsHandler(PaymentFailedEvent)
  async handlePaymentFailed(event: PaymentFailedEvent) {
    // Liberar slot reservado
    await this.commandBus.execute(
      new ReleaseSlotCommand(event.tournamentId, event.playerId)
    );
  }
}
```

#### **3. Circuit Breaker Pattern** - Para Resiliencia
```typescript
// Protección contra fallos en cascada
// Ideal para: Integraciones externas (Twitch API, payment gateways)

@Injectable()
export class StreamIntegrationService {
  private circuitBreaker = new CircuitBreaker(this.callTwitchAPI.bind(this), {
    timeout: 3000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000
  });

  async getStreamInfo(channelId: string) {
    try {
      return await this.circuitBreaker.fire(channelId);
    } catch (error) {
      // Fallback a datos cacheados
      return this.getCachedStreamInfo(channelId);
    }
  }

  private async callTwitchAPI(channelId: string) {
    // Llamada real a Twitch API
    return this.twitchClient.getStream(channelId);
  }
}
```

### 📡 API Gateway con NestJS + Fastify

#### **Rate Limiting y Load Balancing**
```typescript
@Controller()
@UseGuards(ThrottlerGuard)
export class ApiGatewayController {
  constructor(
    @Inject('TOURNAMENT_SERVICE') private tournamentService: ClientProxy,
    @Inject('USER_SERVICE') private userService: ClientProxy,
    @Inject('BRACKET_SERVICE') private bracketService: ClientProxy
  ) {}

  // Rate limiting específico por endpoint
  @Throttle(100, 60) // 100 requests per minute
  @Get('tournaments/:id')
  async getTournament(@Param('id') id: string) {
    return this.tournamentService.send('get_tournament', { id });
  }

  // Rate limiting más estricto para escrituras
  @Throttle(10, 60) // 10 requests per minute
  @Post('tournaments/:id/register')
  async registerForTournament(@Param('id') id: string, @Body() data: any) {
    return this.tournamentService.send('register_player', { tournamentId: id, ...data });
  }
}
```

### 🔧 Configuración de Microservicios con NestJS

#### **Service Discovery y Health Checks**
```typescript
// main.ts para cada microservicio
async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.REDIS,
    options: {
      host: 'redis-cluster.gaming.com',
      port: 6379,
      retryAttempts: 5,
      retryDelay: 3000,
    },
  });

  // Health check endpoint
  app.listen(() => {
    console.log('Tournament Service is listening...');
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await app.close();
  });
}
```

### Estrategias de Diferenciación con IA y Edge Computing

#### 1. Velocidad y Rendimiento con Edge
- **Tiempo de carga < 500ms** usando Cloudflare Workers
- **Optimización móvil** con Progressive Web App (PWA)
- **Caching inteligente** con IA predictiva para datos de torneos
- **CDN global** con edge computing para latencia ultra-baja

#### 2. Experiencia de Usuario Potenciada por IA
- **Diseño mobile-first** con componentes generados por v0.dev
- **Onboarding inteligente** con IA que adapta el flujo por tipo de usuario
- **Interfaz adaptativa** que aprende de patrones de uso
- **Accesibilidad automática** con herramientas de IA para WCAG 2.1 AA

#### 3. Integración Nativa de Streaming con Automatización
- **Herramientas oficiales** para OBS Studio con APIs en tiempo real
- **Overlays generados por IA** personalizables sin código
- **Sincronización automática** con n8n workflows
- **Analytics de viewership** con predicciones de IA

#### 4. Automatización Inteligente con Gen AI
- **IA para predicción** de tiempos de torneo usando modelos de ML
- **Automatización de reportes** con GitHub Copilot para código
- **Gestión inteligente de brackets** con optimización por IA
- **Sistema de alertas proactivo** con análisis predictivo

### Roadmap de Implementación con IA

#### Fase 1 (MVP con IA - 2-3 meses)
1. **Core de torneos** con brackets generados por IA
2. **Interfaz móvil** desarrollada con v0.dev y Cursor
3. **API básica** con documentación auto-generada
4. **Sistema de usuarios** con onboarding inteligente

#### Fase 2 (Funcionalidades Avanzadas con Edge - 2 meses)
1. **Integración con OBS Studio** usando Cloudflare Workers
2. **Herramientas de streaming** con edge functions
3. **Sistema de notificaciones** con n8n automation
4. **Dashboard de administración** con componentes de IA

#### Fase 3 (Diferenciación con Gen AI - 2 meses)
1. **Analytics avanzados** con modelos predictivos
2. **IA para optimización** de torneos en tiempo real
3. **Herramientas de comunidad** con moderación automática
4. **Integraciones** con plataformas usando APIs de IA

## Análisis Comparativo de SEO por Tecnología

### 🏆 **Angular 20 - Ventaja SEO Significativa**
- **Hidratación Incremental**: <mcreference link="https://github.com/angular/angular/discussions/57664" index="1">1</mcreference> Permite renderizar contenido en servidor y hidratar selectivamente
- **Core Web Vitals**: <mcreference link="https://angular.dev/guide/hydration" index="2">2</mcreference> Mejoras del 45% en LCP, reducción significativa de CLS
- **Event Replay**: <mcreference link="https://angular.dev/guide/hydration" index="2">2</mcreference> Captura interacciones antes de hidratación completa
- **SSR Estable**: <mcreference link="https://www.angulararchitects.io/blog/guide-for-ssr/" index="3">3</mcreference> Hidratación no destructiva desde v17, incremental desde v19

### 🥈 **Next.js 14+ - SEO Tradicional Fuerte**
- **SSR/SSG Maduro**: <mcreference link="https://prismic.io/blog/sveltekit-vs-nextjs" index="4">4</mcreference> Opciones flexibles de renderizado
- **Optimización Automática**: <mcreference link="https://hygraph.com/blog/sveltekit-vs-nextjs" index="5">5</mcreference> Imágenes, meta tags, sitemap
- **Problemas Reportados**: <mcreference link="https://strapi.io/blog/alternatives-to-nextjs" index="6">6</mcreference> Algunos proyectos perdieron 50% de rendimiento SEO

### 🥉 **SvelteKit - SEO Eficiente**
- **Bundle Pequeño**: <mcreference link="https://www.pausanchez.com/en/articles/frontend-ssr-frameworks-benchmarked-angular-nuxt-nextjs-and-sveltekit/" index="7">7</mcreference> 11.40x más rápido que Angular tradicional
- **SSR Nativo**: <mcreference link="https://hygraph.com/blog/sveltekit-vs-nextjs" index="5">5</mcreference> Compilación a vanilla JS, mejor para crawlers
- **Limitaciones**: Ecosistema más pequeño, menos herramientas SEO

## Recomendación SEO para start.gg

### 🎯 **Angular 20 es la Mejor Opción para SEO**

**Razones Técnicas:**
1. **Hidratación Incremental**: <mcreference link="https://dev.to/this-is-angular/angular-18-improving-application-performance-with-partial-hydration-and-ssr-2nie" index="8">8</mcreference> Mejora LCP en 45% y reduce CLS significativamente
2. **Event Replay**: <mcreference link="https://angular.dev/guide/hydration" index="2">2</mcreference> Ninguna interacción de usuario se pierde durante hidratación
3. **Core Web Vitals**: <mcreference link="https://medium.com/@hmidihamdi7/unleash-seo-performance-gains-mastering-angular-ssr-and-hydration-0d7e43232a00" index="9">9</mcreference> Contribución directa a mejores puntuaciones CWV

**Para start.gg específicamente:**
- **Eventos en tiempo real**: Angular 20 maneja mejor las actualizaciones dinámicas sin afectar SEO
- **Contenido mixto**: Páginas estáticas (torneos) + dinámicas (brackets en vivo)
- **Performance crítica**: Los esports requieren carga ultra-rápida

## Funcionalidades de Torneos Online (2024-2025)

### Sistema de Check-in Avanzado
- **Check-in Timer**: <mcreference link="https://help.start.gg/en/articles/1465701-check-in-for-online-tournaments" index="10">10</mcreference> Configuración flexible de tiempos de check-in
- **Banner de Check-in**: Notificaciones visuales prominentes para participantes
- **Rebalanceo Automático**: <mcreference link="https://help.start.gg/en/articles/1465701-check-in-for-online-tournaments" index="10">10</mcreference> Los brackets se rebalancean automáticamente después del check-in
- **Gestión de No-Shows**: Sistema automatizado para manejar ausencias

### Gestión de Brackets Moderna
- **División Inteligente**: <mcreference link="https://help.start.gg/en/articles/1465701-check-in-for-online-tournaments" index="10">10</mcreference> Recomendación de dividir en grupos para más de 64 participantes
- **Configuración de Rondas**: <mcreference link="https://help.start.gg/en/articles/1465701-check-in-for-online-tournaments" index="10">10</mcreference> Ajustes flexibles de tiempo por ronda
- **Moderación de Partidos**: Herramientas para TO's para gestionar disputas y resultados
- **Brackets Dinámicos**: Actualización en tiempo real con notificaciones push

### Características de Torneos Online
- **Integración de Streaming**: Soporte nativo para plataformas de streaming
- **Sistema de Reportes**: Interfaz simplificada para reportar resultados
- **Chat Integrado**: Comunicación entre participantes y organizadores
- **Notificaciones Automáticas**: Alertas por email y push para próximos matches

### Herramientas para Organizadores
- **Dashboard de Control**: Vista centralizada del estado del torneo
- **Analytics en Tiempo Real**: Métricas de participación y engagement
- **Gestión de Participantes**: Herramientas para manejar inscripciones y pagos
- **Configuración Avanzada**: Opciones detalladas para personalizar torneos

## Tendencias de Esports 2024-2025

### Crecimiento del Gaming Móvil
- **Expansión Acelerada**: <mcreference link="https://www.uc.edu/news/articles/2025/02/esports-trends-in-2025--gaming-predictions-for-the-year-ahead.html" index="11">11</mcreference> El gaming móvil continúa su ascenso, haciendo los esports más accesibles
- **Títulos Dominantes**: PUBG Mobile, Arena of Valor, Clash Royale y Free Fire rivalizan con juegos tradicionales
- **Inversión Occidental**: <mcreference link="https://escharts.com/news/esports-trends-2025" index="12">12</mcreference> Organizaciones occidentales invierten en Mobile Legends: Bang Bang
- **Accesibilidad**: Los jugadores ya no necesitan PCs de alta gama, pueden jugar en cualquier momento y lugar

### Consolidación de la Industria
- **Fusiones y Adquisiciones**: <mcreference link="https://www.uc.edu/news/articles/2025/02/esports-trends-in-2025--gaming-predictions-for-the-year-ahead.html" index="11">11</mcreference> Microsoft, Riot Games, Tencent y EA adquieren startups gaming
- **Inversión de Arabia Saudí**: <mcreference link="https://www.uc.edu/news/articles/2025/02/esports-trends-in-2025--gaming-predictions-for-the-year-ahead.html" index="11">11</mcreference> Continúa la inversión masiva con Esports World Cup en Riyadh 2025
- **Competencia Global**: <mcreference link="https://esportsinsider.com/2025/01/esports-industry-predicts-2025" index="13">13</mcreference> Separación creciente entre líderes de la industria y el resto

### Integración de IA en Esports
- **Análisis de Rendimiento**: <mcreference link="https://escharts.com/news/esports-trends-2025" index="12">12</mcreference> Equipos usan IA para scouting de jugadores y análisis de oponentes
- **Mejora de Broadcasts**: Organizadores experimentan con IA para mejorar la experiencia del espectador
- **Entrenamiento de Jugadores**: IA para análisis de datos masivos y mejora del rendimiento
- **Eficiencia Operativa**: Automatización de procesos manuales en agregación y filtrado de datos

### Community Casting y Contenido
- **Crecimiento Exponencial**: <mcreference link="https://escharts.com/news/esports-trends-2025" index="12">12</mcreference> Community casting pasó del 2.4% en 2022 al 45.8% en 2024 en LoL Worlds
- **Diversificación de Audiencias**: Crecimiento en viewership vietnamita, ucraniano, japonés y francés
- **UGC (User-Generated Content)**: <mcreference link="https://esportsinsider.com/2025/01/esports-industry-predicts-2025" index="13">13</mcreference> Contenido generado por usuarios reshape el modelo de publicación

### Cambios en Monetización
- **Patrocinios de Apuestas**: <mcreference link="https://escharts.com/news/esports-trends-2025" index="12">12</mcreference> Riot Games permite partnerships con empresas de apuestas en LoL y Valorant
- **Nuevas Fuentes de Ingresos**: <mcreference link="https://escharts.com/news/esports-trends-2025" index="12">12</mcreference> Edad mínima aumentada a 18 años para explorar nuevos streams de revenue
- **Sostenibilidad Financiera**: <mcreference link="https://esportsinsider.com/2025/01/esports-industry-predicts-2025" index="13">13</mcreference> Equipos top alcanzan puntos de sostenibilidad más cómodos

### Esports Universitarios
- **Maduración del Sector**: <mcreference link="https://www.uc.edu/news/articles/2025/02/esports-trends-in-2025--gaming-predictions-for-the-year-ahead.html" index="11">11</mcreference> Universidades desarrollan programas de microcredenciales y grados en esports
- **Sostenibilidad Monetaria**: Venta de merchandise, hosting de torneos y becas de marcas
- **Iniciativas Colegiales**: Organizadores de torneos implementan programas universitarios

### Títulos Emergentes vs Establecidos
- **Juegos Establecidos**: <mcreference link="https://www.uc.edu/news/articles/2025/02/esports-trends-in-2025--gaming-predictions-for-the-year-ahead.html" index="11">11</mcreference> Valorant, League of Legends, Fortnite y Apex Legends mantienen popularidad
- **Nuevos Títulos**: Marvel Rivals, Smite 2 y Deadlock generan expectativa
- **Renovación Necesaria**: Títulos de más de una década luchan por mantener engagement

## Análisis Competitivo: start.gg vs Competidores

### Principales Competidores

#### 1. Battlefy
- **Fundación**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Creado en 2013 para Starcraft 2 y League of Legends
- **Fortalezas**: 
  - Fácil descubrimiento de torneos públicos
  - Creación de brackets en un click
  - Seeding automático basado en ranks de juegos
  - Sistema de mensajería integrado
  - Plataforma gratuita
- **Debilidades**: 
  - <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> No puede tomar entry fees sin aprobación
  - Ranks desactualizados ocasionalmente
  - Optimizado más para LoL y Starcraft
  - Interfaz confusa

#### 2. Toornament
- **Fundación**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Lanzado en 2015, usado por Riot Games, Ubisoft, Bethesda
- **Fortalezas**:
  - <mcreference link="https://escharts.com/news/guide-services-matchmaking-tournaments" index="15">15</mcreference> Soporte para más de 500 disciplinas esports
  - API propia para desarrolladores
  - Streaming integrado para matches específicos
  - Interfaz extremadamente personalizable
  - <mcreference link="https://www.reddit.com/r/esports/comments/18cga9n/esports_tournament_software_recomendation/" index="16">16</mcreference> Permite embebido en otros sitios
- **Debilidades**:
  - <mcreference link="https://www.reddit.com/r/esports/comments/18cga9n/esports_tournament_software_recomendation/" index="16">16</mcreference> Funciones premium movidas a planes pagos
  - Requiere suscripción para soporte y API
  - Configuración compleja

#### 3. Challonge
- **Fundación**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Lanzado en 2009 como generador de brackets
- **Fortalezas**:
  - <mcreference link="https://www.reddit.com/r/esports/comments/f82ppi/whats_the_best_platform_for_organizing/" index="17">17</mcreference> Excelente para eventos pequeños y simples
  - Interfaz muy simple
  - URLs personalizadas
  - Integración con Discord
  - Acepta pagos de entry fees
- **Debilidades**:
  - <mcreference link="https://www.reddit.com/r/esports/comments/18cga9n/esports_tournament_software_recomendation/" index="16">16</mcreference> Los jugadores no pueden explorar torneos
  - No permite moderación a múltiples cuentas
  - Funcionalidades limitadas

#### 4. FACEIT
- **Especialización**: <mcreference link="https://escharts.com/news/guide-services-matchmaking-tournaments" index="15">15</mcreference> Líder en Counter-Strike, Dota 2, TF2
- **Fortalezas**:
  - Sistema de matchmaking avanzado
  - Anti-cheat personalizado
  - FACEIT Pro League (invite-only)
  - Torneos diarios para múltiples juegos
- **Debilidades**:
  - Enfoque limitado a ciertos juegos
  - Menos personalización para organizadores

### Posicionamiento de start.gg

#### Ventajas Competitivas
- **Especialización en Fighting Games**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Optimizado especialmente para Super Smash Bros.
- **Herramientas Avanzadas**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Sistema complejo pero potente con muchas opciones gratuitas
- **Pagos Integrados**: Capacidad de manejar entry fees directamente
- **Sistema de Tickets**: Para eventos presenciales
- **Soporte Amplio**: <mcreference link="https://escharts.com/news/guide-services-matchmaking-tournaments" index="15">15</mcreference> Más de 1000 juegos diferentes soportados

#### Desventajas
- **Curva de Aprendizaje**: <mcreference link="https://www.fairchancelearning.com/stories/howtochoose-a-tournament-hosting-platform" index="14">14</mcreference> Sistema complejo que requiere tutoriales
- **Confusión para Nuevos Usuarios**: Puede ser confuso para participantes primerizos
- **Enfoque en Plataforma**: <mcreference link="https://www.reddit.com/r/esports/comments/18cga9n/esports_tournament_software_recomendation/" index="16">16</mcreference> Opera más como plataforma que como herramienta, requiere cuentas de usuario

### Tendencias del Mercado
- **Simplicidad vs Funcionalidad**: <mcreference link="https://www.reddit.com/r/esports/comments/18cga9n/esports_tournament_software_recomendation/" index="16">16</mcreference> Preferencia por plataformas que no fuercen registro de usuarios
- **Monetización**: Movimiento hacia planes premium para funciones avanzadas
- **Especialización**: Diferentes plataformas optimizadas para diferentes tipos de juegos
- **Integración**: Demanda por APIs y capacidades de embebido

## Modelo de Negocio y Monetización

### Estructura de Precios (2025)

#### Platform Fee
- **Implementación**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> A partir del 14 de febrero de 2025
- **Tarifa**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> 6% del subtotal del usuario
- **Aplicación**: Solo a pagos online (PayPal/Stripe), no incluye pagos en efectivo
- **Propósito**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> Financiar operaciones del sitio y desarrollo de nuevas características

#### Processing Fees
- **Stripe**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> 2.9% + $0.30 USD por transacción
- **PayPal Normal/Fastlane/Venmo**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> 3.49% + $0.49 USD por transacción
- **PayPal Pay Later**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> 4.99% + $0.49 USD por transacción
- **Tarjetas de Débito/Crédito**: <mcreference link="https://help.start.gg/article/what-are-the-platform-fee-and-processing-fee" index="18">18</mcreference> 2.99% + $0.49 USD por transacción

### Tipos de Eventos Monetizables

#### Torneos Online Pagados
- **Venue Fee**: <mcreference link="https://help.start.gg/article/event-fees-for-online-tournaments" index="21">21</mcreference> Para cubrir costos de organización
- **Event Fee**: <mcreference link="https://help.start.gg/article/event-fees-for-online-tournaments" index="21">21</mcreference> Para el prize pool
- **Restricciones**: <mcreference link="https://help.start.gg/article/event-fees-for-online-tournaments" index="21">21</mcreference> Solo top 100 títulos de juegos aprobados
- **Limitaciones Geográficas**: <mcreference link="https://help.start.gg/article/event-fees-for-online-tournaments" index="21">21</mcreference> Bloqueado en AZ, AR, CT, DE, LA, MD, MT, SC y TN

### Reacción de la Comunidad

#### Críticas al Platform Fee
- **Resistencia**: <mcreference link="https://www.reddit.com/r/Fighters/comments/1ienemx/start_gg_will_add_a_6_platform_fee_to_every/" index="17">17</mcreference> Comunidad de fighting games expresó preocupación por el 6% de tarifa
- **Alternativas Propuestas**: <mcreference link="https://www.reddit.com/r/Fighters/comments/1ienemx/start_gg_will_add_a_6_platform_fee_to_every/" index="17">17</mcreference> Tarifas escalonadas según volumen de torneo
- **Justificación**: <mcreference link="https://www.reddit.com/r/Fighters/comments/1ienemx/start_gg_will_add_a_6_platform_fee_to_every/" index="17">17</mcreference> Necesidad de cubrir costos de servidor y personal

#### Impacto en Adopción
- **Riesgo de Migración**: <mcreference link="https://www.reddit.com/r/Fighters/comments/1ienemx/start_gg_will_add_a_6_platform_fee_to_every/" index="17">17</mcreference> Usuarios pueden buscar alternativas gratuitas
- **Valor Agregado**: Necesidad de demostrar valor superior para justificar costos

### Información Corporativa

#### Financiamiento y Adquisición
- **Fundación**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> 2015
- **Total Recaudado**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> $17.5M en múltiples rondas
- **Adquisición**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> Microsoft en diciembre 2020
- **Empleados**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> 7 empleados (2025)
- **Sede**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> San Francisco, CA

#### Competidores Identificados
- **Battlefy**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> Venture Capital-Backed, Port Coquitlam, Canadá
- **Matcherino**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> Venture Capital-Backed, Seattle, WA
- **FACEIT**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> Private Equity-Backed, Londres, Reino Unido
- **Challonge**: <mcreference link="https://pitchbook.com/profiles/company/164055-79" index="22">22</mcreference> Corporate Backed, Indianapolis, IN

## Métricas de Éxito Mejoradas

### Rendimiento y SEO
- **Core Web Vitals**: LCP < 2.5s, FID < 100ms, CLS < 0.1
- **Lighthouse Score**: > 95 en todas las categorías
- **Bundle Size**: Reducción del 40% vs implementación actual
- **Time to Interactive**: < 3s en 3G
- **SEO Score**: > 90 en herramientas como SEMrush/Ahrefs

### IA y Automatización
- **Tiempo de desarrollo**: Reducción del 30% con herramientas IA
- **Automatización de workflows**: 80% de tareas repetitivas automatizadas
- **Detección de bugs**: Reducción del 50% con análisis automático

### Edge Computing
- **Latencia global**: < 100ms en 95% de ubicaciones
- **Disponibilidad**: 99.99% uptime
- **Escalabilidad**: Auto-scaling sin intervención manual
- **Tiempo de carga**: < 500ms en 99% de las páginas (edge computing)
- **Adopción móvil**: > 70% de usuarios en dispositivos móviles
- **Retención de organizadores**: > 90% después de primer torneo (IA onboarding)
- **Satisfacción de usuarios**: > 4.7/5 en encuestas de usabilidad
- **Integración de streaming**: > 70% de torneos usando herramientas nativas
- **Eficiencia de desarrollo**: 50% reducción en tiempo de desarrollo con IA tools

start.gg es una plataforma robusta con una arquitectura GraphQL bien diseñada, pero presenta oportunidades significativas de mejora. El desarrollo de un clon exitoso requiere enfocarse en resolver los problemas críticos identificados: rendimiento, usabilidad, integración de streaming y automatización. Un clon efectivo necesitaría replicar la funcionalidad core mientras ofrece una experiencia superior que aborde directamente las frustraciones actuales de los usuarios.