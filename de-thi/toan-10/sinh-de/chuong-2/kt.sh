#!/bin/bash
# kt.sh <tên-file> [xem]: sinh, kiểm tra, quét chữ lạ, ảnh ghép
S=C:/Users/ADMIN/.claude/skills/lam-de-kiem-tra-theo-bai-hoc; D=$(cd ../..; pwd -W); f=$1
node sinh.mjs --xem $f > .xem-$f.log 2>.loi-$f.log; cat .loi-$f.log; tail -1 .xem-$f.log
node $S/scripts/check-lesson-exams.mjs --matrix $D/$f.ma-tran.md $D/$f-tb.json $D/$f-kha.json $D/$f-gioi.json
node scan.mjs ../.. "^$f"
