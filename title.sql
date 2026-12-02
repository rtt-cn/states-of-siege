-- 四面楚歌（States of Siege 系列）模块注册
-- 大厅显示名 = title_name；剧本在创建对局时选（同一 title 下四个剧本：
--   soviet-dawn / first-jihad / ottoman-sunset / wmte，均在 rules.js 的 scenario_list 注册）
-- 在 server 主库（默认 server/db，可用环境变量 DATABASE 覆盖）执行一次，然后重启 server
insert or ignore into titles ( title_id, title_name, bgg, is_symmetric )
values ( 'states-of-siege', '四面楚歌', 0, 1 );
