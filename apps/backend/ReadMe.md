# Chrona_jhs 백엔드

**Chrona_jhs** 백엔드 서버에 오신 것을 환영합니다!  
Spring Boot와 Gradle을 사용하여 빠르게 서버를 실행하고 관리할 수 있습니다.

---

## 🚀 서버 실행

1. 프로젝트 루트에서 Gradle Wrapper로 서버 시작:

```bash
./gradlew bootRun
```

- 서버가 켜지면 `http://localhost:8080/`에서 API를 테스트할 수 있습니다.

---

## 🛑 서버 종료

- 서버를 종료하려면 다른 터미널에서 다음 명령어 실행:

```bash
./gradlew --stop
```

---

## 🌐 테스트

- 서버 실행 후 브라우저에서 접속:

```
http://localhost:8080/
```

- API가 정상 동작하는지 확인 가능

---

## 💡 팁

- 처음 실행 시 `gradlew` 파일에 실행 권한이 없으면 아래 명령어 실행:

```bash
chmod +x gradlew
```

- 이후 `./gradlew bootRun`으로 서버 실행 가능
