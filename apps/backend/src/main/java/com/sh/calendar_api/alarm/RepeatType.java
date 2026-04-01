package com.sh.calendar_api.alarm;

import java.time.LocalDateTime;

public enum RepeatType {
    NONE {
        public LocalDateTime nextTime(LocalDateTime time) {
            return null;
        }
    },
    DAILY {
        public LocalDateTime nextTime(LocalDateTime time) {
            return time.plusDays(1);
        }
    },
    WEEKLY {
        public LocalDateTime nextTime(LocalDateTime time) {
            return time.plusWeeks(1);
        }
    };

    public abstract LocalDateTime nextTime(LocalDateTime time);
}
