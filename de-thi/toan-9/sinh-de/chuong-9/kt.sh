# kt.sh <tên-file> : sinh + kiểm tra + quét chữ
F=$1; S="C:/Users/ADMIN/.claude/skills/lam-de-kiem-tra-theo-bai-hoc"; D=../..
node sinh.mjs --xem $F > /tmp/xem-$F.txt 2>&1; grep -E "LỖI|$F" /tmp/xem-$F.txt
node $S/scripts/check-lesson-exams.mjs --matrix $D/$F.ma-tran.md $D/$F-tb.json $D/$F-kha.json $D/$F-gioi.json 2>&1 | grep -E "ERR|WARN|lỗi"
node scan.mjs $D "^$F"
