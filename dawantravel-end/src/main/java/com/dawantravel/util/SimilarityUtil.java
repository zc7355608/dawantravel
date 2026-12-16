package com.dawantravel.util;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * 相似度工具：皮尔逊 / 余弦 / Jaccard.
 */
public final class SimilarityUtil {

    private SimilarityUtil() {}

    /**
     * 皮尔逊相关系数（要求有共同评分项）.
     * @return [-1, 1], 没有共同项时返回 0
     */
    public static double pearson(Map<Long, Double> a, Map<Long, Double> b) {
        if (a == null || b == null || a.isEmpty() || b.isEmpty()) return 0;
        Set<Long> common = new HashSet<>(a.keySet());
        common.retainAll(b.keySet());
        if (common.size() < 2) return 0;

        double sumA = 0, sumB = 0;
        for (Long id : common) {
            sumA += a.get(id);
            sumB += b.get(id);
        }
        double meanA = sumA / common.size();
        double meanB = sumB / common.size();

        double num = 0, denA = 0, denB = 0;
        for (Long id : common) {
            double da = a.get(id) - meanA;
            double db = b.get(id) - meanB;
            num += da * db;
            denA += da * da;
            denB += db * db;
        }
        double denom = Math.sqrt(denA * denB);
        if (denom == 0) return 0;
        double v = num / denom;
        if (Double.isNaN(v) || Double.isInfinite(v)) return 0;
        return v;
    }

    /**
     * 余弦相似度（基于共同评分项的子向量）.
     */
    public static double cosine(Map<Long, Double> a, Map<Long, Double> b) {
        if (a == null || b == null || a.isEmpty() || b.isEmpty()) return 0;
        double dot = 0, na = 0, nb = 0;
        for (Map.Entry<Long, Double> e : a.entrySet()) {
            Double bv = b.get(e.getKey());
            if (bv != null) dot += e.getValue() * bv;
            na += e.getValue() * e.getValue();
        }
        for (Double v : b.values()) nb += v * v;
        double denom = Math.sqrt(na * nb);
        if (denom == 0) return 0;
        return dot / denom;
    }

    /**
     * Jaccard 相似度（基于集合）.
     */
    public static double jaccard(Set<Long> a, Set<Long> b) {
        if (a == null || b == null) return 0;
        if (a.isEmpty() && b.isEmpty()) return 0;
        Set<Long> inter = new HashSet<>(a);
        inter.retainAll(b);
        Set<Long> union = new HashSet<>(a);
        union.addAll(b);
        if (union.isEmpty()) return 0;
        return (double) inter.size() / union.size();
    }
}
