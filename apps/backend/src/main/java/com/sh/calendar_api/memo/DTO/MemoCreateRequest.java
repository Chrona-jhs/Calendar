package com.sh.calendar_api.memo.DTO;

import com.sh.calendar_api.memo.PriorityColor;
import lombok.Getter;

@Getter
public class MemoCreateRequest {

    private String memoKey;           // 사용자 지정 ID
    private String contents;          // 메모 내용
    private PriorityColor priorityColor;
}
