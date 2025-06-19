const express = require('express');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// CSV Batch Uploader Server
console.log('Starting CSV Batch Uploader Server...');

// ミドルウェア設定
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静的ファイルの提供
app.use(express.static(path.join(__dirname, 'public')));

// メモリストレージ設定（ファイルアップロード用）
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// ルートエンドポイント
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// CSVデータをAPIで受信するエンドポイント
app.post('/api/upload', (req, res) => {
    try {
        const data = req.body;
        // バッチ（配列）か単一オブジェクトか判定
        if (Array.isArray(data)) {
            // バッチ処理
            const results = data.map((row) => {
                if (row['都道府県'] && row['野菜名'] && row['生産量']) {
                    return {
                        success: true,
                        message: 'データが正常に処理されました',
                        data: {
                            prefecture: row['都道府県'],
                            vegetable: row['野菜名'],
                            production: row['生産量'],
                            timestamp: new Date().toISOString()
                        }
                    };
                } else {
                    return {
                        success: false,
                        message: '必要なフィールドが不足しています（都道府県、野菜名、生産量）',
                        receivedData: row
                    };
                }
            });
            res.json({
                success: results.every(r => r.success),
                results
            });
        } else {
            // 単一データ
            if (data['都道府県'] && data['野菜名'] && data['生産量']) {
                res.json({
                    success: true,
                    message: 'データが正常に処理されました',
                    data: {
                        prefecture: data['都道府県'],
                        vegetable: data['野菜名'],
                        production: data['生産量'],
                        timestamp: new Date().toISOString()
                    }
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: '必要なフィールドが不足しています（都道府県、野菜名、生産量）',
                    receivedData: data
                });
            }
        }
    } catch (error) {
        console.error('API処理エラー:', error);
        res.status(500).json({
            success: false,
            message: 'サーバー内部エラー',
            error: error.message
        });
    }
});

// CSVファイル全体のアップロードエンドポイント（オプション）
app.post('/api/upload-file', upload.single('csvFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'ファイルがアップロードされませんでした'
            });
        }

        const csvContent = req.file.buffer.toString('utf-8');
        console.log('Uploaded CSV content:', csvContent);

        res.json({
            success: true,
            message: 'CSVファイルが正常にアップロードされました',
            filename: req.file.originalname,
            size: req.file.size,
            contentPreview: csvContent.substring(0, 200) + '...'
        });

    } catch (error) {
        console.error('ファイルアップロードエラー:', error);
        res.status(500).json({
            success: false,
            message: 'ファイルアップロードに失敗しました',
            error: error.message
        });
    }
});

// API情報エンドポイント
app.get('/api/info', (req, res) => {
    res.json({
        name: 'CSV Uploader API',
        version: '1.0.0',
        description: '都道府県別野菜生産量データを処理するAPI',
        endpoints: {
            'POST /api/upload': 'CSVの1行分のデータを処理',
            'POST /api/upload-file': 'CSVファイル全体をアップロード',
            'GET /api/info': 'API情報を取得'
        },
        expectedDataFormat: {
            '都道府県': '例: 東京都',
            '野菜名': '例: トマト',
            '生産量': '例: 1000'
        }
    });
});

// エラーハンドリングミドルウェア
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404エラーハンドリング
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'エンドポイントが見つかりません'
    });
});

// サーバー起動
app.listen(PORT, () => {
    console.log(`🚀 CSV Batch Uploader Server is running on http://localhost:${PORT}`);
    console.log(`📁 Serving static files from: ${path.join(__dirname, 'public')}`);
    console.log(`🔗 API Info: http://localhost:${PORT}/api/info`);
});

module.exports = app;
