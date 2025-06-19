import csv
import random
from datetime import datetime

# 基準データ（2023年）を読み込み
base_data = []
with open('sample_data.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        base_data.append(row)

# 50年分のデータを生成（1974年から2023年）
years = list(range(1974, 2024))
extended_data = []

print(f"基準データ数: {len(base_data)}行")
print(f"生成対象年数: {len(years)}年")
print(f"総生成予定データ数: {len(base_data) * len(years)}行")

for year in years:
    print(f"処理中: {year}年...")
    
    for base_row in base_data:
        # 年度による変動率を計算
        year_diff = year - 2023
        
        # 基本的な変動パターン
        # - 1970年代は現在の50-60%
        # - 1980年代は現在の60-70%
        # - 1990年代は現在の70-85%
        # - 2000年代は現在の85-95%
        # - 2010年代は現在の95-100%
        # - 2020年代は現在の100-105%
        
        if year < 1980:
            base_multiplier = random.uniform(0.45, 0.65)
        elif year < 1990:
            base_multiplier = random.uniform(0.55, 0.75)
        elif year < 2000:
            base_multiplier = random.uniform(0.65, 0.85)
        elif year < 2010:
            base_multiplier = random.uniform(0.80, 0.95)
        elif year < 2020:
            base_multiplier = random.uniform(0.90, 1.05)
        else:
            base_multiplier = random.uniform(0.95, 1.10)
        
        # 気候変動や技術進歩による変動（±10%）
        climate_variation = random.uniform(0.9, 1.1)
        
        # 野菜種類による特性変動
        vegetable = base_row['野菜名']
        if vegetable in ['米', 'じゃがいも', '玉ねぎ', 'キャベツ', '大根']:
            # 主食系・基本野菜は安定
            stability_factor = random.uniform(0.95, 1.05)
        elif vegetable in ['いちご', 'トマト', 'きゅうり', 'なす']:
            # 施設園芸系は技術進歩の恩恵
            if year > 2000:
                stability_factor = random.uniform(1.0, 1.15)
            else:
                stability_factor = random.uniform(0.85, 1.0)
        else:
            # その他
            stability_factor = random.uniform(0.9, 1.1)
        
        # 最終的な生産量を計算
        original_production = float(base_row['生産量'])
        final_multiplier = base_multiplier * climate_variation * stability_factor
        new_production = int(original_production * final_multiplier)
        
        # 新しい行を作成
        new_row = {
            '都道府県': base_row['都道府県'],
            '野菜名': base_row['野菜名'],
            '生産量': str(new_production),
            '単位': base_row['単位'],
            '年度': str(year)
        }
        
        extended_data.append(new_row)

# 新しいCSVファイルに書き込み
output_filename = 'sample_data_50years.csv'
with open(output_filename, 'w', newline='', encoding='utf-8') as f:
    fieldnames = ['都道府県', '野菜名', '生産量', '単位', '年度']
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    
    writer.writeheader()
    for row in extended_data:
        writer.writerow(row)

print(f"\n✅ 完了!")
print(f"📁 出力ファイル: {output_filename}")
print(f"📊 総データ数: {len(extended_data):,}行")
print(f"📈 期間: 1974年-2023年 ({len(years)}年間)")
print(f"🗾 都道府県数: {len(set(row['都道府県'] for row in extended_data))}都道府県")
print(f"🥬 野菜種類数: {len(set(row['野菜名'] for row in extended_data))}種類")

# 統計情報を表示
print(f"\n📈 データ統計:")
for year in [1974, 1980, 1990, 2000, 2010, 2020, 2023]:
    year_data = [row for row in extended_data if row['年度'] == str(year)]
    total_production = sum(int(row['生産量']) for row in year_data if row['単位'] == 'トン')
    print(f"  {year}年: {total_production:,}トン ({len(year_data)}品目)")
