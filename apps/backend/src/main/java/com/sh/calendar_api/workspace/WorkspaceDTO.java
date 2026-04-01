package com.sh.calendar_api.workspace;

public class WorkspaceDTO {

    public static class CreateRequest {
        private String name;
        private String description;

        public String getName() {
            return name;
        }

        public String getDescription() {
            return description;
        }
    }

    public static class UpdateRequest {
        private String name;
        private String description;

        public String getName() {
            return name;
        }

        public String getDescription() {
            return description;
        }
    }
}
