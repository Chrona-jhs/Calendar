package com.sh.calendar_api.memo.DTO;

import com.sh.calendar_api.memo.PriorityColor;
import lombok.Getter;

@Getter
public class MemoUpdateRequest {

    private String contents;
    private PriorityColor priorityColor;
}
