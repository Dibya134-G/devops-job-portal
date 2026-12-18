
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    environment {
        COMPOSE_PROJECT_NAME = 'devops-job-portal'
        TEST_API_URL = 'http://localhost:8081'
    }

    stages {

        stage('Check Environment') {
            steps {
                bat 'git --version'
                bat 'node --version'
                bat 'npm --version'
                bat 'docker version'
                bat 'docker compose version'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('backend') {
                    bat 'npm ci'
                }

                dir('frontend') {
                    bat 'npm ci'
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    bat 'npm run build'
                }
            }
        }

        stage('Validate Docker Compose') {
            steps {
                bat 'docker compose config --quiet'
                bat 'docker volume inspect careerhub-data'
            }
        }

        stage('Docker Build') {
            steps {
                bat 'docker compose build'
            }
        }

        stage('Local Deployment') {
            steps {
                bat 'docker compose up -d --wait --wait-timeout 120'
            }
        }

        stage('Automated API Testing') {
            steps {
                dir('backend') {
                    bat 'npm test'
                }
            }
        }

        stage('Health Check') {
            steps {
                powershell '''
                    $response = Invoke-RestMethod `
                        http://localhost:8081/api/health

                    if ($response.status -ne "healthy") {
                        throw "Health check failed"
                    }

                    Write-Output "Application Healthy"
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                bat 'docker compose ps'
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline Successful'
            echo 'CareerHub Application Running Successfully'
            echo 'Website: http://localhost:8081'
        }

        failure {
            echo 'Pipeline Failed - Check Console Output'
            bat 'docker compose logs --tail=100'
        }

        always {
            echo 'Pipeline Execution Completed'
        }
    }
}
