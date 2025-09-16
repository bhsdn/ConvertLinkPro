-- CPS推广项目内容管理系统数据库设计
-- PostgreSQL Schema
-- 数据库名: convertlinkpro

-- 1. 项目表
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 2. 子项目表
CREATE TABLE sub_projects (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 3. 内容类型定义表
CREATE TABLE content_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    field_type VARCHAR(50) NOT NULL, -- text, url, image, date, number
    has_expiry BOOLEAN DEFAULT false,
    is_system BOOLEAN DEFAULT false, -- 是否为系统预设类型
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 子项目内容表（EAV模式）
CREATE TABLE sub_project_contents (
    id SERIAL PRIMARY KEY,
    sub_project_id INTEGER NOT NULL REFERENCES sub_projects(id) ON DELETE CASCADE,
    content_type_id INTEGER NOT NULL REFERENCES content_types(id) ON DELETE CASCADE,
    content_value TEXT,
    expiry_days INTEGER, -- 有效天数
    expiry_date DATE, -- 到期日期
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    UNIQUE(sub_project_id, content_type_id) -- 每个子项目每种内容类型只能有一条记录
);

-- 5. 文字口令表
CREATE TABLE text_commands (
    id SERIAL PRIMARY KEY,
    sub_project_id INTEGER NOT NULL REFERENCES sub_projects(id) ON DELETE CASCADE,
    command_text TEXT NOT NULL,
    expiry_days INTEGER NOT NULL, -- 有效天数
    expiry_date DATE NOT NULL, -- 到期日期
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 创建索引以提升查询性能
CREATE INDEX idx_sub_projects_project_id ON sub_projects(project_id);
CREATE INDEX idx_sub_projects_sort_order ON sub_projects(sort_order);
CREATE INDEX idx_sub_project_contents_sub_project_id ON sub_project_contents(sub_project_id);
CREATE INDEX idx_sub_project_contents_content_type_id ON sub_project_contents(content_type_id);
CREATE INDEX idx_sub_project_contents_expiry_date ON sub_project_contents(expiry_date);
CREATE INDEX idx_text_commands_sub_project_id ON text_commands(sub_project_id);
CREATE INDEX idx_text_commands_expiry_date ON text_commands(expiry_date);

-- 触发器函数：自动更新updated_at字段
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要的表添加updated_at自动更新触发器
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sub_projects_updated_at BEFORE UPDATE ON sub_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sub_project_contents_updated_at BEFORE UPDATE ON sub_project_contents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_text_commands_updated_at BEFORE UPDATE ON text_commands
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 触发器函数：自动计算到期日期
CREATE OR REPLACE FUNCTION calculate_expiry_date()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.expiry_days IS NOT NULL THEN
        NEW.expiry_date = CURRENT_DATE + INTERVAL '1 day' * NEW.expiry_days;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为内容表添加自动计算到期日期的触发器
CREATE TRIGGER calculate_sub_project_contents_expiry BEFORE INSERT OR UPDATE ON sub_project_contents
    FOR EACH ROW EXECUTE FUNCTION calculate_expiry_date();

CREATE TRIGGER calculate_text_commands_expiry BEFORE INSERT OR UPDATE ON text_commands
    FOR EACH ROW EXECUTE FUNCTION calculate_expiry_date();

-- 插入预设内容类型
INSERT INTO content_types (name, field_type, has_expiry, is_system, description) VALUES
('短链接', 'url', false, true, '推广短链接，无时效性'),
('长链接', 'url', false, true, '推广长链接，无时效性'),
('团口令', 'text', true, true, '团购口令，有时效性限制'),
('唤起协议', 'text', false, true, 'App唤起协议，无时效性'),
('H5图片', 'image', false, true, 'H5页面图片资源，无时效性'),
('小程序图片', 'image', false, true, '小程序图片资源，无时效性');

-- 创建视图：项目统计信息
CREATE VIEW project_stats AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.created_at,
    p.updated_at,
    COUNT(sp.id) as sub_project_count,
    COALESCE(content_stats.total_contents, 0) as total_contents,
    COALESCE(content_stats.expired_contents, 0) as expired_contents
FROM projects p
LEFT JOIN sub_projects sp ON p.id = sp.project_id AND sp.is_active = true
LEFT JOIN (
    SELECT 
        sp.project_id,
        COUNT(spc.id) + COUNT(tc.id) as total_contents,
        COUNT(CASE WHEN spc.expiry_date < CURRENT_DATE THEN 1 END) + 
        COUNT(CASE WHEN tc.expiry_date < CURRENT_DATE THEN 1 END) as expired_contents
    FROM sub_projects sp
    LEFT JOIN sub_project_contents spc ON sp.id = spc.sub_project_id AND spc.is_active = true
    LEFT JOIN text_commands tc ON sp.id = tc.sub_project_id AND tc.is_active = true
    GROUP BY sp.project_id
) content_stats ON p.id = content_stats.project_id
WHERE p.is_active = true
GROUP BY p.id, p.name, p.description, p.created_at, p.updated_at, content_stats.total_contents, content_stats.expired_contents;

-- 创建视图：子项目统计信息
CREATE VIEW sub_project_stats AS
SELECT 
    sp.id,
    sp.project_id,
    sp.name,
    sp.description,
    sp.sort_order,
    sp.created_at,
    sp.updated_at,
    COUNT(DISTINCT spc.id) as content_count,
    COUNT(DISTINCT tc.id) as text_command_count,
    COUNT(CASE WHEN spc.expiry_date < CURRENT_DATE THEN 1 END) + 
    COUNT(CASE WHEN tc.expiry_date < CURRENT_DATE THEN 1 END) as expired_count
FROM sub_projects sp
LEFT JOIN sub_project_contents spc ON sp.id = spc.sub_project_id AND spc.is_active = true
LEFT JOIN text_commands tc ON sp.id = tc.sub_project_id AND tc.is_active = true
WHERE sp.is_active = true
GROUP BY sp.id, sp.project_id, sp.name, sp.description, sp.sort_order, sp.created_at, sp.updated_at;

-- 示例数据插入（用于测试）
INSERT INTO projects (name, description) VALUES
('淘宝推广项目', '淘宝商品推广活动管理'),
('京东推广项目', '京东商品推广活动管理');

INSERT INTO sub_projects (project_id, name, description, sort_order) VALUES
(1, '数码产品推广', '电子设备和数码产品推广', 1),
(1, '服装推广', '时尚服装类商品推广', 2),
(2, '家电推广', '家用电器商品推广', 1);

INSERT INTO sub_project_contents (sub_project_id, content_type_id, content_value, expiry_days) VALUES
(1, 1, 'https://s.click.taobao.com/xxxxx', NULL),
(1, 3, '￥Abc123Def￥', 7),
(2, 1, 'https://s.click.taobao.com/yyyyy', NULL);

INSERT INTO text_commands (sub_project_id, command_text, expiry_days) VALUES
(1, '数码好物推荐，点击查看详情', 3),
(1, '限时优惠，错过等一年', 5),
(2, '时尚穿搭，一键拥有', 7);