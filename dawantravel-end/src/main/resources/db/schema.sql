-- ============================================================
-- Dawan Travel Recommendation System - Database Schema
-- ============================================================

DROP DATABASE IF EXISTS dawantravel;
CREATE DATABASE dawantravel DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dawantravel;

-- ---------- 1. user ----------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    id           BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    username     VARCHAR(50)  UNIQUE NOT NULL COMMENT '用户名',
    email        VARCHAR(100) UNIQUE NOT NULL COMMENT '邮箱',
    password     VARCHAR(255) NOT NULL COMMENT 'BCrypt 密码',
    nickname     VARCHAR(50)  COMMENT '昵称',
    avatar       VARCHAR(500) COMMENT '头像URL',
    role         TINYINT DEFAULT 0 COMMENT '0-普通用户, 1-管理员',
    create_time  DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='用户表';

-- ---------- 2. city ----------
DROP TABLE IF EXISTS `city`;
CREATE TABLE `city` (
    id           BIGINT PRIMARY KEY AUTO_INCREMENT,
    name         VARCHAR(50) UNIQUE NOT NULL COMMENT '城市名',
    description  TEXT COMMENT '城市介绍',
    cover_image  VARCHAR(500) COMMENT '封面图',
    sort_order   INT DEFAULT 0,
    create_time  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='城市表';

-- ---------- 3. scenic_spot ----------
DROP TABLE IF EXISTS `scenic_spot`;
CREATE TABLE `scenic_spot` (
    id                 BIGINT PRIMARY KEY AUTO_INCREMENT,
    name               VARCHAR(100) NOT NULL,
    city_id            BIGINT NOT NULL,
    address            VARCHAR(300),
    description        TEXT,
    cover_image        VARCHAR(500),
    images             TEXT COMMENT 'JSON array of image URLs',
    category           VARCHAR(50) COMMENT '自然风光/历史文化/主题乐园/城市地标/美食探店',
    opening_hours      VARCHAR(200),
    ticket_price       DECIMAL(10,2) DEFAULT 0,
    suggested_duration VARCHAR(50),
    transportation     VARCHAR(500),
    avg_rating         DECIMAL(2,1) DEFAULT 0.0,
    rating_count       INT DEFAULT 0,
    favorite_count     INT DEFAULT 0,
    view_count         INT DEFAULT 0,
    status             TINYINT DEFAULT 1 COMMENT '0-下架 1-上架',
    create_time        DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_city (city_id),
    INDEX idx_category (category),
    INDEX idx_status_rating (status, avg_rating)
) ENGINE=InnoDB COMMENT='景点表';

-- ---------- 4. tag ----------
DROP TABLE IF EXISTS `tag`;
CREATE TABLE `tag` (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    name        VARCHAR(30) UNIQUE NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='标签表';

-- ---------- 5. spot_tag ----------
DROP TABLE IF EXISTS `spot_tag`;
CREATE TABLE `spot_tag` (
    spot_id BIGINT NOT NULL,
    tag_id  BIGINT NOT NULL,
    PRIMARY KEY (spot_id, tag_id),
    INDEX idx_tag (tag_id)
) ENGINE=InnoDB COMMENT='景点-标签关联';

-- ---------- 6. user_rating ----------
DROP TABLE IF EXISTS `user_rating`;
CREATE TABLE `user_rating` (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id     BIGINT NOT NULL,
    spot_id     BIGINT NOT NULL,
    rating      TINYINT NOT NULL,
    review      VARCHAR(1000),
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_spot (user_id, spot_id),
    INDEX idx_user (user_id),
    INDEX idx_spot (spot_id)
) ENGINE=InnoDB COMMENT='评分/评论';

-- ---------- 7. user_favorite ----------
DROP TABLE IF EXISTS `user_favorite`;
CREATE TABLE `user_favorite` (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id     BIGINT NOT NULL,
    spot_id     BIGINT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_spot (user_id, spot_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB COMMENT='收藏';

-- ---------- 8. travel_plan ----------
DROP TABLE IF EXISTS `travel_plan`;
CREATE TABLE `travel_plan` (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id     BIGINT NOT NULL,
    city_id     BIGINT NOT NULL,
    title       VARCHAR(100),
    days        INT,
    plan_data   JSON,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id)
) ENGINE=InnoDB COMMENT='行程';
