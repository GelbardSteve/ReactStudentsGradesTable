// E2E tests on Jenkins: the same steps as .github/workflows/e2e.yml.
// Needs an agent with Docker, and the plugins: Pipeline, Docker Pipeline, Git, JUnit, Credentials Binding, Allure.
pipeline {
  agent any

  options {
    timeout(time: 30, unit: 'MINUTES')
    // A new build of the same branch stops the old one
    disableConcurrentBuilds(abortPrevious: true)
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  environment {
    // playwright.config.ts: retries, production build of the React app, no reuse of running servers
    CI = 'true'
    BASE_URL = 'http://localhost:3000'
    API_URL = 'http://localhost:4000'
    // Demo user from students/seed.sql (e2e-playwright/.env is not in git)
    ADMIN_EMAIL = 'admin@example.com'
    ADMIN_PASSWORD = 'admin'
    // A throwaway MySQL that lives only for this build
    DB_HOST = 'mysql'
    DB_USER = 'root'
    DB_PASSWORD = 'root'
    DB_NAME = 'stevegel_students'
    TEST_IMAGE = 'students-e2e'
  }

  stages {
    stage('Build test image') {
      steps {
        script {
          // Docker names allow only letters, numbers, '_', '.', '-' (branch names can have '/')
          env.DOCKER_NAME = "e2e-${env.BUILD_TAG}".replaceAll('[^A-Za-z0-9_.-]', '-')
        }
        sh 'docker build -t "$TEST_IMAGE" -f ci/Dockerfile ci'
      }
    }

    stage('Start database') {
      steps {
        // A network per build: the test container reaches MySQL by the name "mysql"
        sh '''
          docker network create "$DOCKER_NAME"
          docker run -d --name "$DOCKER_NAME-mysql" --network "$DOCKER_NAME" --network-alias mysql \
            -e MYSQL_ROOT_PASSWORD="$DB_PASSWORD" mysql:8.0
          # TCP ping: it only answers once the real server is up (not the setup one)
          until docker exec "$DOCKER_NAME-mysql" mysqladmin ping -h 127.0.0.1 -uroot -p"$DB_PASSWORD" --silent; do
            sleep 2
          done
        '''
      }
    }

    stage('Load data') {
      steps {
        // Schema + demo data (includes the admin user from e2e-playwright/.env)
        sh '''
          docker exec -i "$DOCKER_NAME-mysql" mysql -uroot -p"$DB_PASSWORD" < students/schema.sql
          docker exec -i "$DOCKER_NAME-mysql" mysql -uroot -p"$DB_PASSWORD" < students/seed.sql
        '''
      }
    }

    stage('Install') {
      steps {
        script {
          docker.image(env.TEST_IMAGE).inside {
            sh '''
              # The container runs as the Jenkins user, which has no home folder there
              export HOME="$WORKSPACE/.ci-home"
              npm ci --prefix ServerMySQL
              npm ci --prefix reactApp
              npm ci --prefix e2e-playwright
            '''
          }
        }
      }
    }

    stage('E2E tests') {
      steps {
        script {
          // Playwright starts the API and the React app itself (webServer in playwright.config.ts)
          docker.image(env.TEST_IMAGE).inside("--network ${env.DOCKER_NAME} --ipc=host") {
            // Used only to explain failed tests in the Allure report
            withCredentials([string(credentialsId: 'gemini-api-key', variable: 'GEMINI_API_KEY')]) {
              sh '''
                export HOME="$WORKSPACE/.ci-home"
                cd e2e-playwright && npx playwright test
              '''
            }
          }
        }
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'e2e-playwright/results/junit.xml'
      allure results: [[path: 'e2e-playwright/allure-results']]
      // Stop MySQL even when a stage failed
      sh '''
        if [ -n "$DOCKER_NAME" ]; then
          docker rm -f "$DOCKER_NAME-mysql" || true
          docker network rm "$DOCKER_NAME" || true
        fi
      '''
    }
    failure {
      // Download and open with: npx playwright show-report playwright-report
      archiveArtifacts allowEmptyArchive: true, artifacts: 'e2e-playwright/playwright-report/**, e2e-playwright/test-results/**'
    }
  }
}
