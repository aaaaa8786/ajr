
const QURAN_API = "https://api.alquran.cloud/v1";

const QuranFeatures = {
    audio: null,

    // تشغيل تلاوة السورة
    async playSurah(surahNumber, reciter = "ar.alafasy") {
        try {
            const response = await fetch(
                `${QURAN_API}/surah/${surahNumber}/${reciter}`
            );

            const result = await response.json();

            if (!result.data || !result.data.ayahs.length) {
                throw new Error("لا توجد تلاوة متاحة");
            }

            this.stopAudio();

            let index = 0;
            const ayahs = result.data.ayahs;

            const playNext = () => {
                if (index >= ayahs.length) return;

                this.audio = new Audio(ayahs[index].audio);
                index++;

                this.audio.onended = playNext;
                this.audio.play();
            };

            playNext();

        } catch (error) {
            alert("تعذر تشغيل التلاوة. حاول مرة أخرى.");
        }
    },

    // إيقاف التلاوة
    stopAudio() {
        if (this.audio) {
            this.audio.pause();
            this.audio = null;
        }
    },

    // جلب تفسير آية
    async getTafsir(surah, ayah) {
        try {
            const response = await fetch(
                `${QURAN_API}/ayah/${surah}:${ayah}/ar.muyassar`
            );

            const result = await response.json();
            return result.data.text;

        } catch {
            return "تعذر تحميل التفسير.";
        }
    },

    // حفظ آية في المفضلة
    saveFavorite(surah, ayah, text) {
        const favorites = JSON.parse(
            localStorage.getItem("quranFavorites") || "[]"
        );

        const exists = favorites.some(item =>
            item.surah === surah && item.ayah === ayah
        );

        if (exists) return false;

        favorites.push({ surah, ayah, text });

        localStorage.setItem(
            "quranFavorites",
            JSON.stringify(favorites)
        );

        return true;
    },

    // جلب المفضلة
    getFavorites() {
        return JSON.parse(
            localStorage.getItem("quranFavorites") || "[]"
        );
    },

    // حفظ موضع القراءة
    saveReading(surah, ayah) {
        localStorage.setItem(
            "quranReading",
            JSON.stringify({ surah, ayah })
        );
    },

    // استرجاع موضع القراءة
    getReading() {
        return JSON.parse(
            localStorage.getItem("quranReading") || "null"
        );
    },

    // حساب تقدم الختمة
    getProgress() {
        const reading = this.getReading();

        if (!reading) return 0;

        const totalAyahs = 6236;
        let completed = 0;

        // حساب تقريبي للآيات السابقة
        const surahAyahs = [
            7,286,200,176,120,165,206,75,129,109,
            123,111,43,52,99,128,111,110,98,135,
            112,78,118,64,77,227,93,88,69,60,
            34,30,73,54,45,83,182,88,75,85,
            54,53,89,59,37,35,38,29,18,45,
            60,49,62,55,78,96,29,22,24,13,
            14,11,11,18,12,12,30,52,52,44,
            28,28,20,56,40,31,50,40,46,42,
            29,19,36,25,22,17,19,26,30,20,
            15,21,11,8,8,19,5,8,8,11,
            11,8,3,9,5,4,7,3,6,3,
            5,4,5,6
        ];

        for (let i = 0; i < reading.surah - 1; i++) {
            completed += surahAyahs[i] || 0;
        }

        completed += reading.ayah - 1;

        return Math.min(
            100,
            Math.round((completed / totalAyahs) * 100)
        );
    }
};
