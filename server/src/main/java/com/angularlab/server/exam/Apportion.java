package com.angularlab.server.exam;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Splits a whole number between keys in proportion to their weights, the way seats are shared out by largest remainder. */
public final class Apportion {

    private Apportion() {
    }

    /**
     * Each key first gets the floor of its share. The seats left over go one each to the keys with the largest
     * remainders; equal remainders go to the earlier key. A zero weight always gets zero. The result keeps the key order
     * of `weights` and adds up to `total` (or is all zeros when every weight is zero).
     */
    public static Map<String, Integer> largestRemainder(LinkedHashMap<String, Integer> weights, int total) {
        long sum = weights.values().stream().mapToLong(Integer::longValue).sum();
        Map<String, Integer> result = new LinkedHashMap<>();
        if (sum == 0) {
            weights.keySet().forEach(key -> result.put(key, 0));
            return result;
        }

        record Share(String key, long remainder) {
        }
        List<Share> shares = new ArrayList<>();
        int given = 0;
        for (Map.Entry<String, Integer> entry : weights.entrySet()) {
            long scaled = (long) entry.getValue() * total;
            int floor = (int) (scaled / sum);
            result.put(entry.getKey(), floor);
            given += floor;
            shares.add(new Share(entry.getKey(), scaled % sum));
        }

        // A stable sort keeps the earlier key first among equal remainders.
        shares.sort(Comparator.comparingLong(Share::remainder).reversed());
        for (int i = 0; i < total - given; i++) {
            result.merge(shares.get(i).key(), 1, Integer::sum);
        }
        return result;
    }
}
