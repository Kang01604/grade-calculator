// CI pipeline for the Multibranch job "grade-calculator-ci".
// Which stages run depends on the branch:
//   feature/*  -> Checkout, Install and Test, Coverage, Dependency Audit
//   develop    -> + Build
//   main       -> + SonarQube Analysis, Quality Gate, Build, Archive Artifact
pipeline {
    agent any

    tools {
        // NodeJS installation name from Manage Jenkins > Tools
        nodejs 'node22'
    }

    options {
        timestamps()
        // Lets the CD job copy this job's archived artifact
        copyArtifactPermission('grade-calculator-cd')
        // Keep the last 30 builds (and their artifacts) per branch
        buildDiscarder(logRotator(numToKeepStr: '30'))
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.BRANCH_NAME}, CI build #${env.BUILD_NUMBER}"
            }
        }

        stage('Install and Test') {
            steps {
                // npm ci installs exactly what package-lock.json lists
                sh 'npm ci'
                // A failing test exits non-zero, which fails this stage and stops the pipeline
                sh 'npm test'
            }
        }

        stage('Coverage') {
            steps {
                // Writes coverage/lcov.info for SonarQube and prints a coverage table
                sh 'npm run coverage'
            }
        }

        stage('Dependency Audit') {
            steps {
                // Checks package-lock.json against the npm advisory database.
                // A high or critical vulnerability exits non-zero and fails the build.
                sh 'npm audit --audit-level=high'
            }
        }

        stage('SonarQube Analysis') {
            when { branch 'main' }
            steps {
                script {
                    // Scanner installation name from Manage Jenkins > Tools
                    def scannerHome = tool 'sonar-scanner'
                    // Server name from Manage Jenkins > System > SonarQube servers
                    withSonarQubeEnv('sonarqube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            when { branch 'main' }
            steps {
                // Waits for SonarQube's webhook; a failed gate aborts here,
                // so Build and Archive Artifact never run
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Build') {
            when { anyOf { branch 'main'; branch 'develop' } }
            steps {
                sh 'npm run build'
            }
        }

        stage('Archive Artifact') {
            when { branch 'main' }
            steps {
                // Package only the production build and the Dockerfile (no node_modules)
                sh "tar -czf react-app-${env.BUILD_NUMBER}.tar.gz dist Dockerfile"
                sh "tar -tzf react-app-${env.BUILD_NUMBER}.tar.gz"
                archiveArtifacts artifacts: "react-app-${env.BUILD_NUMBER}.tar.gz", fingerprint: true
            }
        }
    }

    post {
        failure {
            echo "CI build #${env.BUILD_NUMBER} on ${env.BRANCH_NAME} failed - see the first red stage above."
        }
    }
}
